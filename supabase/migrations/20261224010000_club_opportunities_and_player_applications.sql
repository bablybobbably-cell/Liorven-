-- LIORVEN club/academy opportunity publishing and player applications.
-- Tables remain private; clients use only these authorization-checked RPCs.

begin;

alter table public.opportunity_applications
  add column if not exists review_message text,
  add column if not exists withdrawn_at timestamptz,
  add column if not exists withdrawn_by uuid references auth.users(id) on delete set null;

create or replace function public.manage_club_opportunity(
  p_organization_id uuid,
  p_title text,
  p_description text,
  p_playing_position text,
  p_min_birth_date date,
  p_max_birth_date date,
  p_country_code text,
  p_preferred_foot text,
  p_criteria jsonb,
  p_closes_at timestamptz,
  p_publish boolean,
  p_opportunity_id uuid default null
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_id uuid;
  v_role_allowed boolean;
  v_existing_published_at timestamptz;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_organization_id is null or p_publish is null then
    raise exception 'organization_and_publish_choice_required' using errcode='22023';
  end if;
  if p_title is null or char_length(btrim(p_title)) not between 3 and 160 then
    raise exception 'title_must_be_between_3_and_160_characters' using errcode='22023';
  end if;
  if p_playing_position is null or char_length(btrim(p_playing_position)) not between 2 and 80 then
    raise exception 'valid_playing_position_required' using errcode='22023';
  end if;
  if p_description is not null and char_length(p_description) > 4000 then
    raise exception 'description_too_long' using errcode='22023';
  end if;
  if p_min_birth_date is not null and p_max_birth_date is not null
     and p_min_birth_date > p_max_birth_date then
    raise exception 'invalid_birth_date_range' using errcode='22023';
  end if;
  if p_country_code is not null and upper(p_country_code) !~ '^[A-Z]{2}$' then
    raise exception 'invalid_country_code' using errcode='22023';
  end if;
  if p_preferred_foot is not null and p_preferred_foot not in ('right','left','both') then
    raise exception 'invalid_preferred_foot' using errcode='22023';
  end if;
  if p_criteria is not null and
     (jsonb_typeof(p_criteria) <> 'object' or octet_length(p_criteria::text) > 12000) then
    raise exception 'criteria_must_be_a_small_json_object' using errcode='22023';
  end if;
  if p_publish and p_closes_at is not null and p_closes_at <= now() then
    raise exception 'closing_time_must_be_in_the_future' using errcode='22023';
  end if;

  if not exists (
    select 1 from public.organizations o
    where o.id=p_organization_id
      and o.status='active'
      and o.organization_type in ('club','academy')
  ) then
    raise exception 'active_club_or_academy_required' using errcode='42501';
  end if;

  select exists (
    select 1
    from public.organization_members m
    where m.organization_id=p_organization_id
      and m.user_id=v_uid
      and m.status='active'
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_role_allowed;

  if not private.is_platform_owner() and not v_role_allowed then
    raise exception 'authorized_organization_manager_required' using errcode='42501';
  end if;

  if p_opportunity_id is null then
    insert into public.club_opportunities(
      organization_id,created_by,title,description,playing_position,
      min_birth_date,max_birth_date,country_code,preferred_foot,criteria,
      status,published_at,closes_at,created_at,updated_at
    ) values (
      p_organization_id,v_uid,btrim(p_title),nullif(btrim(p_description),''),
      btrim(p_playing_position),p_min_birth_date,p_max_birth_date,
      case when p_country_code is null then null else upper(p_country_code) end,
      p_preferred_foot,coalesce(p_criteria,'{}'::jsonb),
      case when p_publish then 'published' else 'draft' end,
      case when p_publish then now() else null end,
      p_closes_at,now(),now()
    ) returning id into v_id;
  else
    select published_at into v_existing_published_at
    from public.club_opportunities
    where id=p_opportunity_id and organization_id=p_organization_id
    for update;
    if not found then
      raise exception 'opportunity_not_found_for_organization' using errcode='P0002';
    end if;

    update public.club_opportunities
    set title=btrim(p_title),
        description=nullif(btrim(p_description),''),
        playing_position=btrim(p_playing_position),
        min_birth_date=p_min_birth_date,
        max_birth_date=p_max_birth_date,
        country_code=case when p_country_code is null then null else upper(p_country_code) end,
        preferred_foot=p_preferred_foot,
        criteria=coalesce(p_criteria,'{}'::jsonb),
        status=case when p_publish then 'published' else 'draft' end,
        published_at=case when p_publish then coalesce(v_existing_published_at,now()) else null end,
        closes_at=p_closes_at,
        updated_at=now()
    where id=p_opportunity_id and organization_id=p_organization_id
    returning id into v_id;
  end if;

  insert into private.audit_events(
    actor_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,'club_opportunity',v_id::text,
    case when p_publish then 'club_opportunity_published' else 'club_opportunity_saved_as_draft' end,
    jsonb_build_object('organization_id',p_organization_id,'updated_existing',p_opportunity_id is not null)
  );

  return v_id;
end;
$function$;

create or replace function public.list_public_club_opportunities(
  p_limit integer default 50
) returns table(
  opportunity_id uuid,
  organization_id uuid,
  organization_name text,
  organization_type text,
  title text,
  description text,
  playing_position text,
  min_birth_date date,
  max_birth_date date,
  country_code text,
  preferred_foot text,
  criteria jsonb,
  published_at timestamptz,
  closes_at timestamptz
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public'
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  return query
  select o.id,o.organization_id,org.name,org.organization_type,o.title,o.description,
    o.playing_position,o.min_birth_date,o.max_birth_date,o.country_code,o.preferred_foot,
    o.criteria,o.published_at,o.closes_at
  from public.club_opportunities o
  join public.organizations org on org.id=o.organization_id
  where o.status='published'
    and o.published_at is not null
    and org.status='active'
    and org.organization_type in ('club','academy')
    and (o.closes_at is null or o.closes_at > now())
  order by o.published_at desc
  limit greatest(1,least(coalesce(p_limit,50),100));
end;
$function$;

create or replace function public.apply_to_club_opportunity(
  p_opportunity_id uuid,
  p_player_user_id uuid,
  p_message text default null
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_birth date;
  v_opportunity public.club_opportunities%rowtype;
  v_application_id uuid;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_opportunity_id is null or p_player_user_id is null then
    raise exception 'opportunity_and_player_required' using errcode='22023';
  end if;
  if p_message is not null and char_length(p_message) > 2000 then
    raise exception 'application_message_too_long' using errcode='22023';
  end if;

  select date_of_birth into v_birth
  from public.player_records
  where user_id=p_player_user_id and registration_status='approved';
  if not found then
    raise exception 'approved_player_record_required' using errcode='P0002';
  end if;

  if v_birth is null then
    raise exception 'player_birth_date_required_for_opportunity' using errcode='22023';
  end if;

  if v_birth > (current_date - interval '18 years')::date
     and p_player_user_id=v_uid then
    raise exception 'guardian_must_apply_for_minor' using errcode='42501';
  end if;
  if not (
    p_player_user_id=v_uid
    or private.guardian_has_player_permission(p_player_user_id,v_uid,'assist_registration')
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  select o.* into v_opportunity
  from public.club_opportunities o
  join public.organizations org on org.id=o.organization_id
  where o.id=p_opportunity_id
    and o.status='published'
    and o.published_at is not null
    and org.status='active'
    and org.organization_type in ('club','academy')
    and (o.closes_at is null or o.closes_at > now())
  for share of o;
  if not found then
    raise exception 'published_opportunity_not_available' using errcode='P0002';
  end if;

  if v_opportunity.min_birth_date is not null and v_birth < v_opportunity.min_birth_date then
    raise exception 'player_outside_opportunity_age_range' using errcode='22023';
  end if;
  if v_opportunity.max_birth_date is not null and v_birth > v_opportunity.max_birth_date then
    raise exception 'player_outside_opportunity_age_range' using errcode='22023';
  end if;

  insert into public.opportunity_applications(
    opportunity_id,player_user_id,submitted_by,status,message,submitted_at
  ) values (
    p_opportunity_id,p_player_user_id,v_uid,'submitted',nullif(btrim(p_message),''),now()
  ) returning id into v_application_id;

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,p_player_user_id,'opportunity_application',v_application_id::text,
    'opportunity_application_submitted',
    jsonb_build_object('opportunity_id',p_opportunity_id,'organization_id',v_opportunity.organization_id)
  );

  return v_application_id;
end;
$function$;

create or replace function public.review_opportunity_application(
  p_application_id uuid,
  p_decision text,
  p_review_message text default null
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_application public.opportunity_applications%rowtype;
  v_organization_id uuid;
  v_allowed boolean;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_application_id is null or p_decision is null
     or p_decision not in ('shortlisted','invited','trial_scheduled','accepted','rejected') then
    raise exception 'valid_application_decision_required' using errcode='22023';
  end if;
  if p_review_message is not null and char_length(p_review_message) > 2000 then
    raise exception 'review_message_too_long' using errcode='22023';
  end if;

  select a.* into v_application
  from public.opportunity_applications a
  where a.id=p_application_id
  for update;
  if not found then
    raise exception 'application_not_found' using errcode='P0002';
  end if;
  select o.organization_id into v_organization_id
  from public.club_opportunities o
  where o.id=v_application.opportunity_id;
  if v_application.status not in ('submitted','shortlisted','invited','trial_scheduled') then
    raise exception 'application_not_open_for_review' using errcode='55000';
  end if;
  if v_application.submitted_by = v_uid or v_application.player_user_id = v_uid then
    raise exception 'applicant_cannot_review_own_application' using errcode='42501';
  end if;

  select exists (
    select 1 from public.organization_members m
    join public.organizations org on org.id=m.organization_id
    where m.organization_id=v_organization_id
      and m.user_id=v_uid
      and m.status='active'
      and org.status='active'
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_allowed;

  if not private.is_platform_owner() and not v_allowed then
    raise exception 'authorized_organization_manager_required' using errcode='42501';
  end if;

  update public.opportunity_applications
  set status=p_decision,
      reviewed_at=now(),
      reviewed_by=v_uid,
      review_message=nullif(btrim(p_review_message),'')
  where id=p_application_id;

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,v_application.player_user_id,'opportunity_application',p_application_id::text,
    'opportunity_application_' || p_decision,
    jsonb_build_object('organization_id',v_organization_id,'review_message',nullif(btrim(p_review_message),''))
  );

  return p_decision;
end;
$function$;

create or replace function public.withdraw_opportunity_application(
  p_application_id uuid
) returns boolean
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_application public.opportunity_applications%rowtype;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  select * into v_application
  from public.opportunity_applications
  where id=p_application_id
  for update;
  if not found then
    raise exception 'application_not_found' using errcode='P0002';
  end if;

  if not (
    v_application.player_user_id=v_uid
    or private.guardian_has_player_permission(v_application.player_user_id,v_uid,'assist_registration')
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;
  if v_application.status in ('accepted','rejected','withdrawn') then
    raise exception 'application_already_closed' using errcode='55000';
  end if;

  update public.opportunity_applications
  set status='withdrawn',withdrawn_at=now(),withdrawn_by=v_uid
  where id=p_application_id;

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,v_application.player_user_id,'opportunity_application',p_application_id::text,
    'opportunity_application_withdrawn','{}'::jsonb
  );
  return true;
end;
$function$;

create or replace function public.list_player_opportunity_applications(
  p_player_user_id uuid
) returns table(
  application_id uuid,
  opportunity_id uuid,
  organization_name text,
  opportunity_title text,
  application_status text,
  submitted_at timestamptz,
  review_message text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_player_user_id is null or not (
    auth.uid()=p_player_user_id
    or private.guardian_has_player_permission(p_player_user_id,auth.uid(),'assist_registration')
    or private.is_platform_owner()
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  return query
  select a.id,o.id,org.name,o.title,a.status,a.submitted_at,a.review_message
  from public.opportunity_applications a
  join public.club_opportunities o on o.id=a.opportunity_id
  join public.organizations org on org.id=o.organization_id
  where a.player_user_id=p_player_user_id
  order by a.submitted_at desc;
end;
$function$;

create or replace function public.list_opportunity_applications_for_organization(
  p_opportunity_id uuid
) returns table(
  application_id uuid,
  player_user_id uuid,
  player_display_name text,
  playing_position text,
  application_status text,
  application_message text,
  submitted_at timestamptz,
  review_message text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_organization_id uuid;
  v_allowed boolean;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  select organization_id into v_organization_id
  from public.club_opportunities
  where id=p_opportunity_id;
  if not found then
    raise exception 'opportunity_not_found' using errcode='P0002';
  end if;

  select exists (
    select 1 from public.organization_members m
    join public.organizations org on org.id=m.organization_id
    where m.organization_id=v_organization_id
      and m.user_id=v_uid
      and m.status='active'
      and org.status='active'
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_allowed;

  if not private.is_platform_owner() and not v_allowed then
    raise exception 'authorized_organization_manager_required' using errcode='42501';
  end if;

  return query
  select a.id,a.player_user_id,coalesce(nullif(btrim(p.display_name),''),'LIORVEN Player'),
    pr.playing_position,a.status,a.message,a.submitted_at,a.review_message
  from public.opportunity_applications a
  join public.player_records pr on pr.user_id=a.player_user_id
  left join public.profiles p on p.id=a.player_user_id
  where a.opportunity_id=p_opportunity_id
  order by a.submitted_at asc;
end;
$function$;

create or replace function public.list_organization_club_opportunities(
  p_organization_id uuid
) returns table(
  opportunity_id uuid,
  title text,
  description text,
  playing_position text,
  min_birth_date date,
  max_birth_date date,
  country_code text,
  preferred_foot text,
  criteria jsonb,
  opportunity_status text,
  published_at timestamptz,
  closes_at timestamptz,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_allowed boolean;
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  select exists (
    select 1
    from public.organization_members m
    join public.organizations org on org.id=m.organization_id
    where m.organization_id=p_organization_id
      and m.user_id=auth.uid()
      and m.status='active'
      and org.status='active'
      and org.organization_type in ('club','academy')
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_allowed;
  if not private.is_platform_owner() and not v_allowed then
    raise exception 'authorized_organization_manager_required' using errcode='42501';
  end if;

  return query
  select o.id,o.title,o.description,o.playing_position,o.min_birth_date,o.max_birth_date,
    o.country_code,o.preferred_foot,o.criteria,o.status,o.published_at,o.closes_at,o.created_at
  from public.club_opportunities o
  where o.organization_id=p_organization_id
  order by o.created_at desc;
end;
$function$;

revoke all on function public.manage_club_opportunity(uuid,text,text,text,date,date,text,text,jsonb,timestamptz,boolean,uuid) from public, anon, authenticated;
grant execute on function public.manage_club_opportunity(uuid,text,text,text,date,date,text,text,jsonb,timestamptz,boolean,uuid) to authenticated;

revoke all on function public.list_organization_club_opportunities(uuid) from public, anon, authenticated;
grant execute on function public.list_organization_club_opportunities(uuid) to authenticated;

revoke all on function public.list_public_club_opportunities(integer) from public, anon, authenticated;
grant execute on function public.list_public_club_opportunities(integer) to authenticated;

revoke all on function public.apply_to_club_opportunity(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.apply_to_club_opportunity(uuid,uuid,text) to authenticated;

revoke all on function public.review_opportunity_application(uuid,text,text) from public, anon, authenticated;
grant execute on function public.review_opportunity_application(uuid,text,text) to authenticated;

revoke all on function public.withdraw_opportunity_application(uuid) from public, anon, authenticated;
grant execute on function public.withdraw_opportunity_application(uuid) to authenticated;

revoke all on function public.list_player_opportunity_applications(uuid) from public, anon, authenticated;
grant execute on function public.list_player_opportunity_applications(uuid) to authenticated;

revoke all on function public.list_opportunity_applications_for_organization(uuid) from public, anon, authenticated;
grant execute on function public.list_opportunity_applications_for_organization(uuid) to authenticated;

commit;
