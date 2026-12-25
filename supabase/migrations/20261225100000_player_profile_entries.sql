create table if not exists public.player_profile_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  entry_type text not null check (entry_type in ('skill','achievement')),
  title text not null check (char_length(btrim(title)) between 2 and 120),
  level text check (level is null or char_length(btrim(level)) between 1 and 60),
  year smallint check (year is null or year between 1900 and extract(year from current_date)::integer),
  organization text check (organization is null or char_length(btrim(organization)) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint player_profile_entries_type_fields_check check (
    (entry_type = 'skill' and year is null and organization is null)
    or (entry_type = 'achievement' and level is null)
  )
);

create index if not exists player_profile_entries_user_type_created_idx
  on public.player_profile_entries(user_id, entry_type, created_at desc);

alter table public.player_profile_entries enable row level security;

drop policy if exists player_profile_entries_select_own on public.player_profile_entries;
create policy player_profile_entries_select_own
  on public.player_profile_entries for select to authenticated
  using (user_id = auth.uid());

drop policy if exists player_profile_entries_insert_own on public.player_profile_entries;
create policy player_profile_entries_insert_own
  on public.player_profile_entries for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists player_profile_entries_update_own on public.player_profile_entries;
create policy player_profile_entries_update_own
  on public.player_profile_entries for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists player_profile_entries_delete_own on public.player_profile_entries;
create policy player_profile_entries_delete_own
  on public.player_profile_entries for delete to authenticated
  using (user_id = auth.uid());

grant select, insert, update, delete on public.player_profile_entries to authenticated;
