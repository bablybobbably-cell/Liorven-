-- LIORVEN: gate club opportunity publication behind platform moderation.
-- Existing public opportunities are not modified by this migration.
begin;

create table if not exists private.club_opportunity_moderation (
  opportunity_id uuid primary key references public.club_opportunities(id) on delete cascade,
  review_status text not null default 'pending'
    check (review_status in ('pending','approved','rejected','appeal_pending')),
  moderation_reason text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  appeal_reason text,
  appealed_by uuid references auth.users(id) on delete set null,
  appealed_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table private.club_opportunity_moderation enable row level security;
revoke all on table private.club_opportunity_moderation from public, anon, authenticated;
create index if not exists club_opportunity_moderation_queue_idx
  on private.club_opportunity_moderation(review_status, updated_at desc);

create or replace function private.gate_club_opportunity_publication()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if new.status='published'
     and coalesce(current_setting('liorven.opportunity_moderation_bypass',true),'') <> 'approved' then
    new.status := 'draft';
    new.published_at := null;
    insert into private.club_opportunity_moderation(
      opportunity_id,review_status,moderation_reason,reviewed_by,reviewed_at,
      appeal_reason,appealed_by,appealed_at,updated_at
    ) values (
      new.id,'pending',null,null,null,null,null,null,now()
    )
    on conflict (opportunity_id) do update
      set review_status='pending',moderation_reason=null,reviewed_by=null,reviewed_at=null,
          appeal_reason=null,appealed_by=null,appealed_at=null,updated_at=now();
  end if;
  return new;
end;
$function$;

drop trigger if exists gate_club_opportunity_publication on public.club_opportunities;
create trigger gate_club_opportunity_publication
before insert or update of status,published_at on public.club_opportunities
for each row execute function private.gate_club_opportunity_publication();

create or replace function public.list_club_opportunity_moderation_queue()
returns table(
  opportunity_id uuid,
  organization_id uuid,
  organization_name text,
  title text,
  description text,
  playing_position text,
  min_birth_date date,
  max_birth_date date,
  country_code text,
  preferred_foot text,
  criteria jsonb,
  review_status text,
  moderation_reason text,
  appeal_reason text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if auth.uid() is null or not private.is_platform_owner() then
    raise exception 'platform_owner_required' using errcode='42501';
  end if;
  return query
  select o.id,o.organization_id,org.name,o.title,o.description,o.playing_position,
    o.min_birth_date,o.max_birth_date,o.country_code,o.preferred_foot,o.criteria,
    m.review_status,m.moderation_reason,m.appeal_reason,o.created_at,m.updated_at
  from private.club_opportunity_moderation m
  join public.club_opportunities o on o.id=m.opportunity_id
  join public.organizations org on org.id=o.organization_id
  where m.review_status in ('pending','appeal_pending')
  order by case when m.review_status='appeal_pending' then 0 else 1 end,m.updated_at asc
  limit 300;
end;
$function$;

create or replace function public.review_club_opportunity_moderation(
  p_opportunity_id uuid,
  p_decision text,
  p_reason text default null
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_row private.club_opportunity_moderation%rowtype;
  v_org uuid;
  v_event text;
begin
  if v_uid is null or not private.is_platform_owner() then
    raise exception 'platform_owner_required' using errcode='42501';
  end if;
  if p_opportunity_id is null or p_decision is null or p_decision not in ('approved','rejected') then
    raise exception 'valid_moderation_decision_required' using errcode='22023';
  end if;
  if p_decision='rejected' and char_length(btrim(coalesce(p_reason,''))) not between 5 and 2000 then
    raise exception 'rejection_reason_must_be_5_to_2000_characters' using errcode='22023';
  end if;
  select * into v_row from private.club_opportunity_moderation
  where opportunity_id=p_opportunity_id for update;
  if not found or v_row.review_status not in ('pending','appeal_pending') then
    raise exception 'moderation_request_not_open' using errcode='55000';
  end if;
  select organization_id into v_org from public.club_opportunities where id=p_opportunity_id for update;
  if p_decision='approved' then
    perform set_config('liorven.opportunity_moderation_bypass','approved',true);
    update public.club_opportunities
      set status='published',published_at=coalesce(published_at,now()),updated_at=now()
      where id=p_opportunity_id;
  else
    update public.club_opportunities
      set status='draft',published_at=null,updated_at=now()
      where id=p_opportunity_id;
  end if;
  update private.club_opportunity_moderation
    set review_status=p_decision,
        moderation_reason=case when p_decision='rejected' then btrim(p_reason) else null end,
        reviewed_by=v_uid,reviewed_at=now(),updated_at=now()
    where opportunity_id=p_opportunity_id;
  v_event := case when p_decision='approved' then 'club_opportunity_moderation_approved' else 'club_opportunity_moderation_rejected' end;
  insert into private.audit_events(actor_user_id,entity_type,entity_id,event_type,details)
  values(v_uid,'club_opportunity',p_opportunity_id::text,v_event,
    jsonb_build_object('organization_id',v_org,'reason',case when p_decision='rejected' then btrim(p_reason) else null end));
  return p_decision;
end;
$function$;

create or replace function public.appeal_club_opportunity_moderation(
  p_opportunity_id uuid,
  p_reason text
) returns boolean
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_org uuid;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_opportunity_id is null or char_length(btrim(coalesce(p_reason,''))) not between 10 and 2000 then
    raise exception 'appeal_reason_must_be_10_to_2000_characters' using errcode='22023';
  end if;
  select o.organization_id into v_org
  from public.club_opportunities o
  join private.club_opportunity_moderation m on m.opportunity_id=o.id
  where o.id=p_opportunity_id and o.status='draft' and m.review_status='rejected'
  for update of o,m;
  if not found then
    raise exception 'rejected_opportunity_required_for_appeal' using errcode='55000';
  end if;
  if not private.is_platform_owner() and not exists(
    select 1 from public.organization_members om
    join public.organizations org on org.id=om.organization_id
    where om.organization_id=v_org and om.user_id=v_uid
      and om.status='active' and org.status='active'
      and om.role in ('org_admin','technical_director','acting_manager')
  ) then
    raise exception 'authorized_organization_manager_required' using errcode='42501';
  end if;
  update private.club_opportunity_moderation
    set review_status='appeal_pending',appeal_reason=btrim(p_reason),
        appealed_by=v_uid,appealed_at=now(),updated_at=now()
    where opportunity_id=p_opportunity_id;
  insert into private.audit_events(actor_user_id,entity_type,entity_id,event_type,details)
  values(v_uid,'club_opportunity',p_opportunity_id::text,'club_opportunity_moderation_appealed',
    jsonb_build_object('organization_id',v_org));
  return true;
end;
$function$;

create or replace function public.get_club_opportunity_moderation_status(
  p_opportunity_id uuid
) returns table(
  review_status text,
  moderation_reason text,
  appeal_reason text,
  appealed_at timestamptz
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_org uuid;
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  select organization_id into v_org from public.club_opportunities where id=p_opportunity_id;
  if not found then return; end if;
  if not private.is_platform_owner() and not exists(
    select 1 from public.organization_members om
    join public.organizations org on org.id=om.organization_id
    where om.organization_id=v_org and om.user_id=auth.uid()
      and om.status='active' and org.status='active'
      and om.role in ('org_admin','technical_director','acting_manager')
  ) then
    raise exception 'authorized_organization_manager_required' using errcode='42501';
  end if;
  return query select m.review_status,m.moderation_reason,m.appeal_reason,m.appealed_at
    from private.club_opportunity_moderation m where m.opportunity_id=p_opportunity_id;
end;
$function$;

revoke all on function public.list_club_opportunity_moderation_queue() from public,anon,authenticated;
grant execute on function public.list_club_opportunity_moderation_queue() to authenticated;
revoke all on function public.review_club_opportunity_moderation(uuid,text,text) from public,anon,authenticated;
grant execute on function public.review_club_opportunity_moderation(uuid,text,text) to authenticated;
revoke all on function public.appeal_club_opportunity_moderation(uuid,text) from public,anon,authenticated;
grant execute on function public.appeal_club_opportunity_moderation(uuid,text) to authenticated;
revoke all on function public.get_club_opportunity_moderation_status(uuid) from public,anon,authenticated;
grant execute on function public.get_club_opportunity_moderation_status(uuid) to authenticated;

commit;
