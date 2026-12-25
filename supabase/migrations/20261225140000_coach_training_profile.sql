-- LIORVEN coach profile: owner-managed public training locations and weekly times.
-- This migration is additive and does not alter player-page UI or player data.
begin;

do $preflight$
begin
  if to_regclass('public.coaches') is null then
    raise exception 'LIORVEN_COACH_PROFILE_REQUIRES_PUBLIC_COACHES';
  end if;
  if to_regprocedure('public.can_use_social_profile(uuid)') is null then
    raise exception 'LIORVEN_COACH_PROFILE_REQUIRES_SOCIAL_ELIGIBILITY_FUNCTION';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='coaches' and column_name='user_id'
  ) or not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='coaches' and column_name='status'
  ) then
    raise exception 'LIORVEN_COACH_PROFILE_COACH_COLUMNS_MISSING';
  end if;
end;
$preflight$;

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
    select 1 from public.coaches c
    where c.user_id = auth.uid() and c.status = 'active'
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
  using (coach_user_id = (select auth.uid()));

grant select on table public.coach_training_sessions to authenticated;
grant insert, update, delete on table public.coach_training_sessions to authenticated;

create or replace view public.public_coach_training_sessions
with (security_barrier = true)
as
select
  s.id, s.coach_user_id, s.title, s.day_of_week, s.start_time,
  s.duration_minutes, s.location_name, s.city
from public.coach_training_sessions s
where s.is_public = true
  and exists (
    select 1 from public.coaches c
    where c.user_id = s.coach_user_id
      and c.status = 'active'
  )
  and public.can_use_social_profile(s.coach_user_id);

revoke all on public.public_coach_training_sessions from public;
grant select on public.public_coach_training_sessions to anon, authenticated;

comment on table public.coach_training_sessions is
  'Coach-owned training locations and schedules. Direct access is owner-only; the public view exposes only explicitly public entries for active coaches.';

commit;
