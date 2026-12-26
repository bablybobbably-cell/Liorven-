# LIORVEN Player Football History — SQL Migration Proposal

Status: proposal only — NOT applied to Supabase. This is a development specification for review. It deliberately does not grant access to minors until a dedicated guardian consent path exists.

```sql
begin;

create table if not exists public.player_football_history_entries (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  created_by_user_id uuid not null references public.profiles(id),
  activity_type text not null check (activity_type in ('club','academy','amateur_team','football_school','trial','camp','other')),
  entity_name text not null check (char_length(btrim(entity_name)) between 2 and 160),
  team_name text null check (team_name is null or char_length(btrim(team_name)) <= 120),
  city text null check (city is null or char_length(btrim(city)) <= 80),
  country text null check (country is null or char_length(btrim(country)) <= 80),
  started_on date null,
  ended_on date null,
  is_current boolean not null default false,
  description text null check (description is null or char_length(btrim(description)) <= 1000),
  verification_status text not null default 'player_declared' check (verification_status in ('player_declared','submitted_for_review','verified','unable_to_verify')),
  verified_by uuid null references auth.users(id),
  verified_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ended_on is null or started_on is null or ended_on >= started_on),
  check (not is_current or ended_on is null),
  check ((verification_status = 'verified' and verified_by is not null and verified_at is not null) or (verification_status <> 'verified' and verified_by is null and verified_at is null))
);

create index if not exists player_football_history_entries_player_dates_idx
  on public.player_football_history_entries (player_user_id, started_on desc, created_at desc);

alter table public.player_football_history_entries enable row level security;

revoke all on table public.player_football_history_entries from public, anon, authenticated;
grant select, delete on table public.player_football_history_entries to authenticated;
grant insert (player_user_id, created_by_user_id, activity_type, entity_name, team_name, city, country, started_on, ended_on, is_current, description)
  on table public.player_football_history_entries to authenticated;
grant update (activity_type, entity_name, team_name, city, country, started_on, ended_on, is_current, description)
  on table public.player_football_history_entries to authenticated;

create policy player_football_history_select_own_adult
  on public.player_football_history_entries for select to authenticated
  using (
    player_user_id = (select auth.uid())
    and exists (select 1 from public.player_records pr
      where pr.user_id = (select auth.uid())
        and pr.date_of_birth <= (current_date - interval '18 years')::date)
  );

create policy player_football_history_insert_own_adult
  on public.player_football_history_entries for insert to authenticated
  with check (
    player_user_id = (select auth.uid())
    and created_by_user_id = (select auth.uid())
    and verification_status = 'player_declared'
    and verified_by is null and verified_at is null
    and exists (select 1 from public.player_records pr
      where pr.user_id = (select auth.uid())
        and pr.date_of_birth <= (current_date - interval '18 years')::date)
  );

create policy player_football_history_update_own_adult
  on public.player_football_history_entries for update to authenticated
  using (
    player_user_id = (select auth.uid())
    and exists (select 1 from public.player_records pr
      where pr.user_id = (select auth.uid())
        and pr.date_of_birth <= (current_date - interval '18 years')::date)
  )
  with check (
    player_user_id = (select auth.uid())
    and exists (select 1 from public.player_records pr
      where pr.user_id = (select auth.uid())
        and pr.date_of_birth <= (current_date - interval '18 years')::date)
  );

create policy player_football_history_delete_own_adult
  on public.player_football_history_entries for delete to authenticated
  using (
    player_user_id = (select auth.uid())
    and exists (select 1 from public.player_records pr
      where pr.user_id = (select auth.uid())
        and pr.date_of_birth <= (current_date - interval '18 years')::date)
  );

create or replace function private.touch_player_football_history_entry()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  new.updated_at := now();
  if row(new.activity_type,new.entity_name,new.team_name,new.city,new.country,new.started_on,new.ended_on,new.is_current,new.description)
     is distinct from
     row(old.activity_type,old.entity_name,old.team_name,old.city,old.country,old.started_on,old.ended_on,old.is_current,old.description) then
    new.verification_status := 'player_declared';
    new.verified_by := null;
    new.verified_at := null;
  end if;
  return new;
end;
$$;

create trigger player_football_history_touch_before_update
  before update on public.player_football_history_entries
  for each row execute function private.touch_player_football_history_entry();

commit;
```

## Important implementation notes

- The table has no organization foreign key. The exact text the player entered is preserved even if the named entity is not registered on LIORVEN.
- There is intentionally no uniqueness constraint on entity name, dates, or activity type. Repeated periods, multiple clubs, 20+ academies, and amateur teams are all allowed.
- `player_records.user_id` remains the single canonical player identity. The foreign key prevents orphan history rows and does not create a second player.
- The authenticated client cannot write verification columns because its column-level INSERT/UPDATE grants omit them. New rows default to `player_declared`; editing content invalidates prior verification through the trigger.
- The policy is adult-self-only for this first phase. Minor entries remain disabled until a dedicated, explicitly consented guardian path is implemented. Do not reuse a generic guardian permission without reviewing its scope.
- No club or academy role receives access. The private LIORVEN Football Passport remains a separate owner-controlled delivery flow.
- Before applying, audit whether the target roles already have table privileges through default privileges, whether `private` schema usage is configured, and whether the trigger function can be executed by the table owner. Confirm exact migration naming through the Supabase CLI; this file is a review proposal, not a migration history entry.
- A separate owner-only review function and append-only verification event log are required before any entry can be marked verified. Do not expose direct UPDATE privileges on verification columns to authenticated users.
- This SQL has not been executed or tested against production. Apply only to a separate development database after explicit approval, then run RLS negative tests and Supabase security advisors.