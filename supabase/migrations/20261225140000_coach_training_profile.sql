-- LIORVEN coach profile: owner-managed public training locations and weekly times.
-- This migration is additive and does not alter player-page UI or player data.
begin;

do $preflight$
begin
  if to_regclass('public.coaches') is null then
    raise exception 'LIORVEN_COACH_PROFILE_REQUIRES_PUBLIC_COACHES';
  end if;
  if to_regclass('public.profiles') is null then
    raise exception 'LIORVEN_COACH_PROFILE_REQUIRES_PROFILES';
  end if;
end;
$preflight$;

-- The live LIORVEN coaches table is organization-scoped and initially has no
-- account link or lifecycle status. Add these fields without changing existing
-- coach records; an organization administrator must explicitly link an account.
alter table public.coaches
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists status text not null default 'active';

do $coach_status_constraint$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.coaches'::regclass
      and conname = 'coaches_status_allowed'
  ) then
    alter table public.coaches
      add constraint coaches_status_allowed
      check (status in ('pending','active','paused'));
  end if;
end;
$coach_status_constraint$;

create index if not exists coaches_user_id_idx
  on public.coaches(user_id)
  where user_id is not null;

create unique index if not exists coaches_org_user_unique_idx
  on public.coaches(organization_id,user_id)
  where user_id is not null;

create table if not exists public.coach_training_sessions (
  id uuid primary key default gen_random_uuid(),
  coach_user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 100),
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  duration_minutes smallint not null default 90 check (duration_minutes between 15 and 300),
  location_name text not null check (char_length(btrim(location_name)) between 2 and 120),
  city text null check (city is null or char_length(city) <= 80),
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_current_user_active_liorven_coach()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.coaches c
    join public.organization_members m
      on m.organization_id = c.organization_id
     and m.user_id = c.user_id
     and m.status = 'active'
     and m.role = 'coach'
    where c.user_id = auth.uid()
      and c.status = 'active'
  );
$$;

revoke all on function public.is_current_user_active_liorven_coach() from public, anon;
grant execute on function public.is_current_user_active_liorven_coach() to authenticated;

create index if not exists coach_training_sessions_public_schedule_idx
  on public.coach_training_sessions (coach_user_id, day_of_week, start_time)
  where is_public = true;

alter table public.coach_training_sessions enable row level security;

drop policy if exists coach_training_sessions_owner_read on public.coach_training_sessions;
create policy coach_training_sessions_owner_read
  on public.coach_training_sessions
  for select to authenticated
  using (coach_user_id = (select auth.uid()));

drop policy if exists coach_training_sessions_owner_insert on public.coach_training_sessions;
create policy coach_training_sessions_owner_insert
  on public.coach_training_sessions
  for insert to authenticated
  with check (
    coach_user_id = (select auth.uid())
    and public.is_current_user_active_liorven_coach()
  );

drop policy if exists coach_training_sessions_owner_update on public.coach_training_sessions;
create policy coach_training_sessions_owner_update
  on public.coach_training_sessions
  for update to authenticated
  using (coach_user_id = (select auth.uid()))
  with check (
    coach_user_id = (select auth.uid())
    and public.is_current_user_active_liorven_coach()
  );

drop policy if exists coach_training_sessions_owner_delete on public.coach_training_sessions;
create policy coach_training_sessions_owner_delete
  on public.coach_training_sessions
  for delete to authenticated
  using (
    coach_user_id = (select auth.uid())
    and public.is_current_user_active_liorven_coach()
  );

-- Do not rely on project-wide default privileges for this sensitive table.
-- Authenticated access is still constrained by the owner-scoped RLS policies above.
revoke all on table public.coach_training_sessions from public, anon;
grant select, insert, update, delete on table public.coach_training_sessions to authenticated;

-- This view intentionally uses the view owner's privileges so public visitors
-- can see only the explicitly filtered public schedule rows. Keep every public
-- eligibility predicate in the view itself; never expose the base table to anon.
create or replace view public.public_coach_training_sessions
with (security_barrier = true)
as
select
  s.id, s.coach_user_id, s.title, s.day_of_week, s.start_time,
  s.duration_minutes, s.location_name, s.city
from public.coach_training_sessions s
where s.is_public = true
  and exists (
    select 1
    from public.coaches c
    join public.organization_members m
      on m.organization_id = c.organization_id
     and m.user_id = c.user_id
     and m.status = 'active'
     and m.role = 'coach'
    where c.user_id = s.coach_user_id
      and c.status = 'active'
  )
  and exists (
    select 1 from public.profiles p
    where p.id = s.coach_user_id
      and p.profile_visibility = 'public'
  );

revoke all on public.public_coach_training_sessions from public;
grant select on public.public_coach_training_sessions to anon, authenticated;

-- Admin-only, organization-scoped directory for linking existing coach accounts.
-- organization_members is intentionally self-readable, so admins must use this
-- narrow RPC instead of broadening table-level SELECT access.
create or replace function public.list_active_coach_accounts(p_organization_id uuid)
returns table (user_id uuid, display_name text)
language sql
stable
security definer
set search_path = ''
as $coach_accounts$
  select m.user_id, coalesce(nullif(btrim(p.display_name), ''), 'مدرب')::text
  from public.organization_members m
  left join public.profiles p on p.id = m.user_id
  where auth.uid() is not null
    and private.has_organization_access(p_organization_id, true)
    and m.organization_id = p_organization_id
    and m.status = 'active'
    and m.role = 'coach'
  order by m.created_at asc, m.user_id asc;
$coach_accounts$;

revoke all on function public.list_active_coach_accounts(uuid) from public, anon;
grant execute on function public.list_active_coach_accounts(uuid) to authenticated;

comment on table public.coach_training_sessions is
  'Coach-owned training locations and schedules. Direct access is owner-only; the public view exposes only explicitly public entries for active coaches with an active coach membership.';

commit;
