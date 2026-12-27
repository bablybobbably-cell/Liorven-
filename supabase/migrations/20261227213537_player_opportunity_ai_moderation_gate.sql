-- LIORVEN player opportunities: require trusted AI moderation and owner publication approval.
-- Organization members may save and submit drafts, but cannot publish directly.
-- Publication stays blocked until a trusted service-role moderation result is recorded.

begin;

alter table public.player_opportunities
  add column if not exists ai_moderation_status text not null default 'pending',
  add column if not exists ai_moderation_reason text,
  add column if not exists ai_moderated_at timestamptz,
  add column if not exists publication_reviewed_by uuid references auth.users(id) on delete set null,
  add column if not exists publication_reviewed_at timestamptz,
  add column if not exists publication_review_reason text;

-- Any legacy publication without the new moderation evidence is returned to review.
update public.player_opportunities
set status = 'pending_review',
    published_at = null,
    ai_moderation_status = 'pending',
    ai_moderation_reason = null,
    ai_moderated_at = null,
    publication_reviewed_by = null,
    publication_reviewed_at = null,
    publication_review_reason = null
where status = 'published';

alter table public.player_opportunities
  drop constraint if exists player_opportunities_status_check;

alter table public.player_opportunities
  add constraint player_opportunities_status_check
  check (status = any (array[
    'draft'::text,
    'pending_review'::text,
    'published'::text,
    'paused'::text,
    'closed'::text,
    'rejected'::text
  ]));

alter table public.player_opportunities
  add constraint player_opportunities_ai_moderation_status_check
  check (ai_moderation_status = any (array[
    'pending'::text,
    'approved'::text,
    'rejected'::text,
    'failed'::text
  ]));

alter table public.player_opportunities
  add constraint player_opportunities_publication_requires_moderation
  check (
    status <> 'published'
    or (
      ai_moderation_status = 'approved'
      and ai_moderated_at is not null
      and publication_reviewed_by is not null
      and publication_reviewed_at is not null
      and char_length(coalesce(publication_review_reason, '')) between 5 and 500
      and published_at is not null
    )
  );

drop policy if exists player_opportunities_org_insert on public.player_opportunities;
create policy player_opportunities_org_insert
on public.player_opportunities
for insert
to authenticated
with check (
  private.has_organization_access(organization_id, true)
  and created_by = (select auth.uid())
  and status = 'draft'
  and ai_moderation_status = 'pending'
  and ai_moderation_reason is null
  and ai_moderated_at is null
  and publication_reviewed_by is null
  and publication_reviewed_at is null
  and publication_review_reason is null
);

drop policy if exists player_opportunities_org_update on public.player_opportunities;
create policy player_opportunities_org_update
on public.player_opportunities
for update
to authenticated
using (private.has_organization_access(organization_id, true))
with check (
  private.has_organization_access(organization_id, true)
  and status = any (array[
    'draft'::text,
    'pending_review'::text,
    'paused'::text,
    'closed'::text
  ])
  and ai_moderation_status = 'pending'
  and ai_moderation_reason is null
  and ai_moderated_at is null
  and publication_reviewed_by is null
  and publication_reviewed_at is null
  and publication_review_reason is null
);

create or replace function public.record_player_opportunity_ai_moderation(
  p_opportunity_id uuid,
  p_status text,
  p_reason text default null
) returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_current_status text;
begin
  if pg_catalog.current_setting('request.jwt.claim.role', true) is distinct from 'service_role'
     and pg_catalog.current_setting('role', true) is distinct from 'service_role' then
    raise exception 'service_role_required' using errcode = '42501';
  end if;

  if p_opportunity_id is null
     or p_status is null
     or p_status not in ('approved', 'rejected', 'failed') then
    raise exception 'invalid_ai_moderation_result' using errcode = '22023';
  end if;

  if p_reason is not null and pg_catalog.char_length(p_reason) > 1000 then
    raise exception 'ai_moderation_reason_too_long' using errcode = '22023';
  end if;

  if p_status in ('rejected', 'failed')
     and pg_catalog.char_length(pg_catalog.btrim(coalesce(p_reason, ''))) < 5 then
    raise exception 'ai_moderation_reason_required' using errcode = '22023';
  end if;

  select o.status
    into v_current_status
  from public.player_opportunities o
  where o.id = p_opportunity_id
  for update;

  if not found then
    raise exception 'opportunity_not_found' using errcode = 'P0002';
  end if;

  if v_current_status <> 'pending_review' then
    raise exception 'opportunity_not_pending_review' using errcode = '55000';
  end if;

  update public.player_opportunities
  set ai_moderation_status = p_status,
      ai_moderation_reason = nullif(pg_catalog.btrim(coalesce(p_reason, '')), ''),
      ai_moderated_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  where id = p_opportunity_id;

  insert into private.audit_events(
    actor_user_id, entity_type, entity_id, event_type, details
  ) values (
    null, 'player_opportunity', p_opportunity_id::text,
    'player_opportunity_ai_moderation_' || p_status,
    pg_catalog.jsonb_build_object('reason', nullif(pg_catalog.btrim(coalesce(p_reason, '')), ''))
  );
end;
$function$;

create or replace function public.review_player_opportunity_publication(
  p_opportunity_id uuid,
  p_decision text,
  p_reason text
) returns boolean
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private', 'auth'
as $function$
declare
  v_op public.player_opportunities%rowtype;
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not private.is_platform_owner() then
    raise exception 'platform_owner_required' using errcode = '42501';
  end if;

  if p_opportunity_id is null
     or p_decision is null
     or p_decision not in ('approve', 'reject') then
    raise exception 'invalid_publication_decision' using errcode = '22023';
  end if;

  if p_reason is null or pg_catalog.char_length(pg_catalog.btrim(p_reason)) not between 5 and 500 then
    raise exception 'publication_review_reason_required' using errcode = '22023';
  end if;

  select o.* into v_op
  from public.player_opportunities o
  where o.id = p_opportunity_id
  for update;

  if not found then
    raise exception 'opportunity_not_found' using errcode = 'P0002';
  end if;

  if v_op.status <> 'pending_review' then
    raise exception 'opportunity_not_pending_review' using errcode = '55000';
  end if;

  if p_decision = 'approve' and v_op.ai_moderation_status <> 'approved' then
    raise exception 'ai_moderation_approval_required' using errcode = '42501';
  end if;

  update public.player_opportunities
  set status = case when p_decision = 'approve' then 'published' else 'rejected' end,
      published_at = case when p_decision = 'approve' then pg_catalog.now() else null end,
      publication_reviewed_by = v_uid,
      publication_reviewed_at = pg_catalog.now(),
      publication_review_reason = pg_catalog.btrim(p_reason),
      updated_at = pg_catalog.now()
  where id = p_opportunity_id;

  perform private.write_audit_event(
    null,
    'player_opportunity',
    p_opportunity_id::text,
    'player_opportunity_publication_' || p_decision,
    pg_catalog.jsonb_build_object(
      'organization_id', v_op.organization_id,
      'ai_moderation_status', v_op.ai_moderation_status,
      'reason', pg_catalog.btrim(p_reason)
    )
  );

  return true;
end;
$function$;

create or replace function public.get_pending_player_opportunities()
returns table (
  opportunity_id uuid,
  organization_id uuid,
  organization_name text,
  created_by uuid,
  opportunity_type text,
  title text,
  description text,
  city text,
  min_age smallint,
  max_age smallint,
  positions text[],
  required_level text,
  ai_moderation_status text,
  ai_moderation_reason text,
  ai_moderated_at timestamptz,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog', 'public', 'private', 'auth'
as $function$
begin
  if auth.uid() is null or not private.is_platform_owner() then
    raise exception 'platform_owner_required' using errcode = '42501';
  end if;

  return query
  select
    o.id, o.organization_id, org.name, o.created_by,
    o.opportunity_type, o.title, o.description, o.city,
    o.min_age, o.max_age, o.positions, o.required_level,
    o.ai_moderation_status, o.ai_moderation_reason, o.ai_moderated_at,
    o.created_at
  from public.player_opportunities o
  join public.organizations org on org.id = o.organization_id
  where o.status = 'pending_review'
  order by o.created_at asc;
end;
$function$;

revoke all on function public.record_player_opportunity_ai_moderation(uuid, text, text) from public, anon, authenticated;
grant execute on function public.record_player_opportunity_ai_moderation(uuid, text, text) to service_role;

revoke all on function public.review_player_opportunity_publication(uuid, text, text) from public, anon, authenticated;
grant execute on function public.review_player_opportunity_publication(uuid, text, text) to authenticated;

revoke all on function public.get_pending_player_opportunities() from public, anon, authenticated;
grant execute on function public.get_pending_player_opportunities() to authenticated;

commit;
