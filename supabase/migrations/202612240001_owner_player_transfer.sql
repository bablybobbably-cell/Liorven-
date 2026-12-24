-- LIORVEN owner-managed player affiliation transfer
-- Draft migration: apply only to an isolated Supabase development database after review.
create table if not exists private.player_transfer_requests (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references auth.users(id) on delete restrict,
  requested_by uuid not null references auth.users(id) on delete restrict,
  entity_type text not null check (entity_type in ('club','academy')),
  destination_id uuid not null,
  destination_organization_id uuid not null references public.organizations(id) on delete restrict,
  player_name_snapshot text not null,
  destination_name_snapshot text not null,
  status text not null default 'pending_consent'
    check (status in ('pending_consent','consented','declined','expired','cancelled','completed')),
  consented_by uuid references auth.users(id) on delete restrict,
  consent_role text check (consent_role in ('player','guardian')),
  consented_at timestamptz,
  expires_at timestamptz not null default (now() + interval '7 days'),
  executed_at timestamptz,
  resulting_affiliation_id uuid references public.player_affiliations(id) on delete set null,
  prior_affiliation_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  constraint player_transfer_consent_state check (
    (status in ('consented','completed') and consented_by is not null and consent_role is not null and consented_at is not null)
    or status not in ('consented','completed')
  )
);

create index if not exists player_transfer_requests_player_created_idx
  on private.player_transfer_requests(player_user_id, created_at desc);
create index if not exists player_transfer_requests_status_expiry_idx
  on private.player_transfer_requests(status, expires_at);

alter table private.player_transfer_requests enable row level security;
revoke all on private.player_transfer_requests from public, anon, authenticated;

create or replace function public.owner_search_transfer_player(p_email text)
returns table (
  player_user_id uuid,
  email text,
  display_name text,
  date_of_birth date,
  registration_status text,
  verified_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not private.is_platform_owner() then
    raise exception 'not_platform_owner' using errcode = '42501';
  end if;
  if p_email is null or length(btrim(p_email)) < 5 or length(btrim(p_email)) > 254 then
    raise exception 'invalid_email_search';
  end if;

  return query
  select u.id,
         u.email::text,
         coalesce(nullif(btrim(p.display_name),''), u.email::text, 'لاعب LIORVEN'),
         pr.date_of_birth,
         pr.registration_status,
         pr.verified_at
  from auth.users u
  join public.player_records pr on pr.user_id = u.id
  left join public.profiles p on p.id = u.id
  where lower(u.email) = lower(btrim(p_email))
  limit 1;
end;
$function$;

create or replace function public.owner_list_transfer_destinations(p_entity_type text)
returns table (
  entity_id uuid,
  organization_id uuid,
  entity_name text,
  organization_name text,
  city text
)
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not private.is_platform_owner() then
    raise exception 'not_platform_owner' using errcode = '42501';
  end if;
  if p_entity_type is null or p_entity_type not in ('club','academy') then
    raise exception 'invalid_entity_type';
  end if;

  if p_entity_type = 'club' then
    return query
      select o.id, o.id, o.name, o.name, null::text
      from public.organizations o
      where o.organization_type = 'club' and o.status = 'active'
      order by o.name;
  else
    return query
      select a.id, a.organization_id, a.name, o.name, a.city
      from public.academies a
      join public.organizations o on o.id = a.organization_id
      where a.status = 'active'
        and o.organization_type = 'academy'
        and o.status = 'active'
      order by a.name;
  end if;
end;
$function$;

create or replace function public.owner_create_player_transfer_request(
  p_player_user_id uuid,
  p_entity_type text,
  p_destination_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_player_name text;
  v_email text;
  v_dob date;
  v_status text;
  v_verified_at timestamptz;
  v_org_id uuid;
  v_destination_name text;
  v_existing uuid;
  v_request_id uuid;
  v_cancelled_ids uuid[];
begin
  if not private.is_platform_owner() then
    raise exception 'not_platform_owner' using errcode = '42501';
  end if;
  if p_player_user_id is null or p_destination_id is null or p_entity_type is null or p_entity_type not in ('club','academy') then
    raise exception 'invalid_transfer_request';
  end if;

  perform 1 from auth.users u where u.id = p_player_user_id for update;
  if not found then raise exception 'player_account_not_found'; end if;
  update private.player_transfer_requests set status='expired'
    where player_user_id=p_player_user_id and entity_type=p_entity_type
      and destination_id=p_destination_id and status in ('pending_consent','consented')
      and expires_at <= now();

  select u.email::text, pr.date_of_birth, pr.registration_status, pr.verified_at,
         coalesce(nullif(btrim(p.display_name),''), u.email::text, 'لاعب LIORVEN')
    into v_email, v_dob, v_status, v_verified_at, v_player_name
  from auth.users u
  join public.player_records pr on pr.user_id = u.id
  left join public.profiles p on p.id = u.id
  where u.id = p_player_user_id;

  if not found then raise exception 'player_account_not_found'; end if;
  if v_status is distinct from 'approved' or v_verified_at is null then
    raise exception 'player_not_verified';
  end if;
  if v_dob is null then raise exception 'player_birth_date_required'; end if;
  if v_dob > current_date then raise exception 'player_birth_date_invalid'; end if;

  if p_entity_type = 'club' then
    select o.id, o.name into v_org_id, v_destination_name
    from public.organizations o
    where o.id = p_destination_id
      and o.organization_type = 'club'
      and o.status = 'active';
  else
    select a.organization_id, a.name into v_org_id, v_destination_name
    from public.academies a
    join public.organizations o on o.id = a.organization_id
    where a.id = p_destination_id
      and a.status = 'active'
      and o.organization_type = 'academy'
      and o.status = 'active';
  end if;
  if v_org_id is null then raise exception 'destination_not_active'; end if;

  select r.id into v_existing
  from private.player_transfer_requests r
  where r.player_user_id = p_player_user_id
    and r.entity_type = p_entity_type
    and r.destination_id = p_destination_id
    and r.status in ('pending_consent','consented')
    and r.expires_at > now()
  order by r.created_at desc
  limit 1
  for update;
  if v_existing is not null then return v_existing; end if;

  -- A player may have only one live transfer proposal per affiliation type.
  -- A newly selected destination cancels older pending/consented proposals of that type.
  with cancelled as (
    update private.player_transfer_requests
       set status='cancelled'
     where player_user_id=p_player_user_id
       and entity_type=p_entity_type
       and destination_id<>p_destination_id
       and status in ('pending_consent','consented')
       and expires_at>now()
    returning id
  )
  select coalesce(array_agg(id), '{}'::uuid[]) into v_cancelled_ids from cancelled;

  if cardinality(v_cancelled_ids)>0 then
    perform private.write_audit_event(
      p_player_user_id,'player_transfer_request',array_to_string(v_cancelled_ids, ','),
      'player_transfer_requests_cancelled',
      jsonb_build_object('cancelled_request_ids',to_jsonb(v_cancelled_ids),
        'replacement_destination_id',p_destination_id)
    );
  end if;

  if exists (
    select 1 from public.player_affiliations pa
    where pa.player_user_id = p_player_user_id
      and pa.entity_type = p_entity_type
      and pa.status = 'active'
      and ((p_entity_type = 'club' and pa.organization_id = v_org_id)
        or (p_entity_type = 'academy' and pa.academy_id = p_destination_id))
  ) then
    raise exception 'already_linked_to_destination';
  end if;

  insert into private.player_transfer_requests(
    player_user_id, requested_by, entity_type, destination_id,
    destination_organization_id, player_name_snapshot, destination_name_snapshot
  ) values (
    p_player_user_id, auth.uid(), p_entity_type, p_destination_id,
    v_org_id, v_player_name, v_destination_name
  ) returning id into v_request_id;

  perform private.write_audit_event(
    p_player_user_id, 'player_transfer_request', v_request_id::text,
    'player_transfer_requested',
    jsonb_build_object('entity_type',p_entity_type,'destination_id',p_destination_id,
      'destination_name',v_destination_name,'expires_at',now()+interval '7 days')
  );
  return v_request_id;
end;
$function$;

create or replace function public.get_my_player_transfer_requests()
returns table (
  request_id uuid,
  player_user_id uuid,
  player_name text,
  entity_type text,
  destination_name text,
  status text,
  expires_at timestamptz,
  created_at timestamptz,
  can_respond boolean,
  consent_role text
)
language sql
stable
security definer
set search_path = ''
as $function$
  select r.id, r.player_user_id, r.player_name_snapshot, r.entity_type,
         r.destination_name_snapshot,
         case when r.status in ('pending_consent','consented') and r.expires_at <= now()
           then 'expired' else r.status end as status,
         r.expires_at, r.created_at,
         (
           r.status = 'pending_consent' and r.expires_at > now()
           and (
             (r.player_user_id = auth.uid()
               and pr.date_of_birth <= (current_date - interval '18 years')::date)
             or exists (
               select 1 from public.guardian_links_effective gle
               where gle.player_user_id = r.player_user_id
                 and gle.guardian_user_id = auth.uid()
                 and gle.effective_status = 'active'
                 and gle.can_assist_registration is true
             )
           )
         ) as can_respond,
         r.consent_role
  from private.player_transfer_requests r
  join public.player_records pr on pr.user_id = r.player_user_id
  where r.status in ('pending_consent','consented','declined','expired','cancelled','completed')
    and (r.player_user_id = auth.uid()
      or exists (
        select 1 from public.guardian_links_effective gle
        where gle.player_user_id = r.player_user_id
          and gle.guardian_user_id = auth.uid()
          and gle.effective_status = 'active'
               and gle.can_assist_registration is true
      ))
  order by r.created_at desc
  limit 50;
$function$;

create or replace function public.respond_to_player_transfer_request(
  p_request_id uuid,
  p_approve boolean
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_request private.player_transfer_requests%rowtype;
  v_dob date;
  v_role text;
begin
  if p_approve is null then
    raise exception 'invalid_transfer_consent_response';
  end if;

  select * into v_request
  from private.player_transfer_requests
  where id = p_request_id
  for update;

  if not found then raise exception 'transfer_request_not_found'; end if;
  if v_request.status <> 'pending_consent' then raise exception 'transfer_request_not_pending'; end if;
  if v_request.expires_at <= now() then
    update private.player_transfer_requests set status='expired' where id=p_request_id;
    return 'expired';
  end if;

  select pr.date_of_birth into v_dob
  from public.player_records pr
  where pr.user_id = v_request.player_user_id;

  if v_dob is null or v_dob > current_date then
    raise exception 'player_birth_date_invalid';
  end if;

  if auth.uid() = v_request.player_user_id
     and v_dob <= (current_date - interval '18 years')::date then
    v_role := 'player';
  elsif exists (
    select 1 from public.guardian_links_effective gle
    where gle.player_user_id = v_request.player_user_id
      and gle.guardian_user_id = auth.uid()
      and gle.effective_status = 'active'
               and gle.can_assist_registration is true
  ) then
    v_role := 'guardian';
  else
    raise exception 'not_authorized_to_consent' using errcode = '42501';
  end if;

  if p_approve then
    update private.player_transfer_requests
      set status='consented', consented_by=auth.uid(), consent_role=v_role, consented_at=now()
      where id=p_request_id;
    perform private.write_audit_event(v_request.player_user_id,'player_transfer_request',p_request_id::text,
      'player_transfer_consent_granted',jsonb_build_object('destination_name',v_request.destination_name_snapshot,'consent_role',v_role));
    return 'consented';
  else
    update private.player_transfer_requests
      set status='declined', consented_by=auth.uid(), consent_role=v_role, consented_at=now()
      where id=p_request_id;
    perform private.write_audit_event(v_request.player_user_id,'player_transfer_request',p_request_id::text,
      'player_transfer_consent_declined',jsonb_build_object('destination_name',v_request.destination_name_snapshot,'consent_role',v_role));
    return 'declined';
  end if;
end;
$function$;

create or replace function public.owner_list_player_transfer_requests()
returns table (
  request_id uuid,
  player_name text,
  entity_type text,
  destination_name text,
  status text,
  created_at timestamptz,
  expires_at timestamptz,
  consent_role text,
  executed_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not private.is_platform_owner() then
    raise exception 'not_platform_owner' using errcode = '42501';
  end if;
  return query
    select r.id, r.player_name_snapshot, r.entity_type, r.destination_name_snapshot,
           case when r.status in ('pending_consent','consented') and r.expires_at <= now()
             then 'expired' else r.status end,
           r.created_at, r.expires_at, r.consent_role, r.executed_at
    from private.player_transfer_requests r
    order by r.created_at desc
    limit 50;
end;
$function$;

create or replace function public.owner_execute_player_transfer(p_request_id uuid)
returns table (result_status text, affiliation_id uuid, player_name text, destination_name text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_request private.player_transfer_requests%rowtype;
  v_player_user_id uuid;
  v_dob date;
  v_registration_status text;
  v_verified_at timestamptz;
  v_org_id uuid;
  v_destination_name text;
  v_player_name text;
  v_player_id uuid;
  v_affiliation_id uuid;
  v_prior_ids uuid[];
begin
  if not private.is_platform_owner() then
    raise exception 'not_platform_owner' using errcode = '42501';
  end if;

  -- Keep the same lock order as request creation: player account, then request.
  select r.player_user_id into v_player_user_id
  from private.player_transfer_requests r
  where r.id=p_request_id;
  if not found then raise exception 'transfer_request_not_found'; end if;
  perform 1 from auth.users u where u.id=v_player_user_id for update;

  select * into v_request
  from private.player_transfer_requests
  where id = p_request_id
  for update;
  if not found then raise exception 'transfer_request_not_found'; end if;
  if v_request.status <> 'consented' then raise exception 'transfer_consent_required'; end if;
  if v_request.expires_at <= now() then
    update private.player_transfer_requests set status='expired' where id=p_request_id;
    return query select 'expired'::text,null::uuid,v_request.player_name_snapshot,v_request.destination_name_snapshot;
    return;
  end if;

  select pr.date_of_birth, pr.registration_status, pr.verified_at
    into v_dob, v_registration_status, v_verified_at
  from public.player_records pr
  where pr.user_id = v_request.player_user_id
  for update;
  if v_registration_status is distinct from 'approved' or v_verified_at is null
     or v_dob is null or v_dob > current_date then
    raise exception 'player_verification_or_birth_date_invalid';
  end if;

  if v_request.consent_role = 'player' then
    if v_request.consented_by <> v_request.player_user_id
       or v_dob > (current_date - interval '18 years')::date then
      raise exception 'player_consent_no_longer_valid';
    end if;
  elsif v_request.consent_role = 'guardian' then
    if not exists (
      select 1 from public.guardian_links_effective gle
      where gle.player_user_id = v_request.player_user_id
        and gle.guardian_user_id = v_request.consented_by
        and gle.effective_status = 'active'
               and gle.can_assist_registration is true
    ) then
      raise exception 'guardian_consent_no_longer_valid';
    end if;
  else
    raise exception 'invalid_consent_role';
  end if;

  if v_request.entity_type = 'club' then
    select o.id, o.name into v_org_id, v_destination_name
    from public.organizations o
    where o.id = v_request.destination_id
      and o.organization_type = 'club' and o.status = 'active';
  else
    select a.organization_id, a.name into v_org_id, v_destination_name
    from public.academies a
    join public.organizations o on o.id = a.organization_id
    where a.id = v_request.destination_id
      and a.status = 'active' and o.organization_type = 'academy' and o.status = 'active';
  end if;
  if v_org_id is null then raise exception 'destination_not_active'; end if;
  if v_org_id is distinct from v_request.destination_organization_id then
    raise exception 'destination_organization_changed_since_request';
  end if;

  perform 1 from public.player_affiliations pa
  where pa.player_user_id = v_request.player_user_id
    and pa.entity_type = v_request.entity_type
    and pa.status = 'active'
  for update;

  select pa.id into v_affiliation_id
  from public.player_affiliations pa
  where pa.player_user_id = v_request.player_user_id
    and pa.entity_type = v_request.entity_type
    and pa.status = 'active'
    and ((v_request.entity_type='club' and pa.organization_id=v_org_id)
      or (v_request.entity_type='academy' and pa.academy_id=v_request.destination_id))
  limit 1;

  if v_affiliation_id is not null then
    update private.player_transfer_requests
      set status='completed', executed_at=now(), resulting_affiliation_id=v_affiliation_id
      where id=p_request_id;
    perform private.write_audit_event(
      v_request.player_user_id,'player_transfer_request',p_request_id::text,
      'player_transfer_already_linked',
      jsonb_build_object('affiliation_id',v_affiliation_id,'destination_name',v_destination_name)
    );
    return query select 'already_linked'::text,v_affiliation_id,
      v_request.player_name_snapshot,v_destination_name;
    return;
  end if;

  select coalesce(nullif(btrim(p.display_name),''), u.email::text, 'لاعب LIORVEN')
    into v_player_name
  from auth.users u left join public.profiles p on p.id=u.id
  where u.id=v_request.player_user_id;

  select p.id into v_player_id
  from public.players p
  where p.organization_id=v_org_id and p.user_id=v_request.player_user_id
  limit 1
  for update;

  if v_player_id is null then
    insert into public.players(organization_id,full_name,gender,status,birth_date,user_id)
    values(v_org_id,coalesce(v_player_name,'لاعب LIORVEN'),'male','active',v_dob,v_request.player_user_id)
    returning id into v_player_id;
  else
    update public.players
       set status='active',
           birth_date=coalesce(birth_date,v_dob),
           branch_id=null
     where id=v_player_id;
  end if;

  select coalesce(array_agg(pa.id), '{}'::uuid[]) into v_prior_ids
  from public.player_affiliations pa
  where pa.player_user_id=v_request.player_user_id
    and pa.entity_type=v_request.entity_type
    and pa.status='active';

  -- Keep old organization rosters consistent with the affiliation history.
  -- Close active team memberships and deactivate only the old organization player rows.
  update public.team_memberships tm
     set left_on=greatest(current_date, tm.joined_on)
   where tm.left_on is null
     and exists (
       select 1
       from public.player_affiliations pa
       join public.players old_player
         on old_player.organization_id=pa.organization_id
        and old_player.user_id=v_request.player_user_id
       where pa.player_user_id=v_request.player_user_id
         and pa.entity_type=v_request.entity_type
         and pa.status='active'
         and tm.player_id=old_player.id
     );

  update public.players old_player
     set status='inactive'
   where old_player.user_id=v_request.player_user_id
     and old_player.organization_id<>v_org_id
     and exists (
       select 1
       from public.player_affiliations pa
       where pa.player_user_id=v_request.player_user_id
         and pa.entity_type=v_request.entity_type
         and pa.status='active'
         and pa.organization_id=old_player.organization_id
     );

  update public.player_affiliations pa
    set status='ended', ended_at=now()
  where pa.player_user_id=v_request.player_user_id
    and pa.entity_type=v_request.entity_type
    and pa.status='active';

  insert into public.player_affiliations(
    player_user_id,entity_type,organization_id,academy_id,branch_id,team_id,
    status,source,created_by,player_id
  ) values (
    v_request.player_user_id,v_request.entity_type,v_org_id,
    case when v_request.entity_type='academy' then v_request.destination_id else null end,
    null,null,'active','admin',auth.uid(),v_player_id
  ) returning id into v_affiliation_id;

  update private.player_transfer_requests
    set status='completed', executed_at=now(), resulting_affiliation_id=v_affiliation_id,
        prior_affiliation_ids=v_prior_ids
  where id=p_request_id;

  perform private.write_audit_event(
    v_request.player_user_id,'player_transfer_request',p_request_id::text,
    'player_affiliation_transferred',
    jsonb_build_object(
      'entity_type',v_request.entity_type,
      'prior_affiliation_ids',to_jsonb(v_prior_ids),
      'new_affiliation_id',v_affiliation_id,
      'destination_organization_id',v_org_id,
      'destination_id',v_request.destination_id,
      'destination_name',v_destination_name,
      'consented_by',v_request.consented_by,
      'consent_role',v_request.consent_role
    )
  );

  return query select 'transferred'::text,v_affiliation_id,v_request.player_name_snapshot,v_destination_name;
end;
$function$;

revoke all on function public.owner_search_transfer_player(text) from public, anon, authenticated;
revoke all on function public.owner_list_transfer_destinations(text) from public, anon, authenticated;
revoke all on function public.owner_create_player_transfer_request(uuid,text,uuid) from public, anon, authenticated;
revoke all on function public.get_my_player_transfer_requests() from public, anon, authenticated;
revoke all on function public.respond_to_player_transfer_request(uuid,boolean) from public, anon, authenticated;
revoke all on function public.owner_list_player_transfer_requests() from public, anon, authenticated;
revoke all on function public.owner_execute_player_transfer(uuid) from public, anon, authenticated;

grant execute on function public.owner_search_transfer_player(text) to authenticated;
grant execute on function public.owner_list_transfer_destinations(text) to authenticated;
grant execute on function public.owner_create_player_transfer_request(uuid,text,uuid) to authenticated;
grant execute on function public.get_my_player_transfer_requests() to authenticated;
grant execute on function public.respond_to_player_transfer_request(uuid,boolean) to authenticated;
grant execute on function public.owner_list_player_transfer_requests() to authenticated;
grant execute on function public.owner_execute_player_transfer(uuid) to authenticated;
