alter table public.player_records
  add column if not exists nationality text,
  add column if not exists secondary_position text,
  add column if not exists jersey_number smallint;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_records'::regclass
      and conname = 'player_records_nationality_length_check'
  ) then
    alter table public.player_records
      add constraint player_records_nationality_length_check
      check (nationality is null or char_length(btrim(nationality)) between 2 and 80);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_records'::regclass
      and conname = 'player_records_secondary_position_check'
  ) then
    alter table public.player_records
      add constraint player_records_secondary_position_check
      check (
        secondary_position is null or secondary_position = any(array[
          'goalkeeper','right_back','left_back','center_back',
          'defensive_midfielder','central_midfielder','attacking_midfielder',
          'right_winger','left_winger','forward'
        ]::text[])
      );
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_records'::regclass
      and conname = 'player_records_jersey_number_check'
  ) then
    alter table public.player_records
      add constraint player_records_jersey_number_check
      check (jersey_number is null or jersey_number between 0 and 99);
  end if;
end
$$;


-- Allow a signed-in player to read only their own linked match and team history.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='match_lineups' and policyname='match_lineups_player_read_own') then
    create policy match_lineups_player_read_own on public.match_lineups
      for select to authenticated
      using (exists (
        select 1 from public.players p
        where p.id = match_lineups.player_id and p.user_id = (select auth.uid())
      ));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='matches' and policyname='matches_player_read_own') then
    create policy matches_player_read_own on public.matches
      for select to authenticated
      using (exists (
        select 1 from public.match_lineups ml
        join public.players p on p.id = ml.player_id and p.organization_id = ml.organization_id
        where ml.match_id = matches.id
          and ml.organization_id = matches.organization_id
          and p.user_id = (select auth.uid())
      ));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='team_memberships' and policyname='team_memberships_player_read_own') then
    create policy team_memberships_player_read_own on public.team_memberships
      for select to authenticated
      using (exists (
        select 1 from public.players p
        where p.id = team_memberships.player_id and p.user_id = (select auth.uid())
      ));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='teams' and policyname='teams_player_read_own') then
    create policy teams_player_read_own on public.teams
      for select to authenticated
      using (exists (
        select 1 from public.team_memberships tm
        join public.players p on p.id = tm.player_id and p.organization_id = tm.organization_id
        where tm.team_id = teams.id
          and tm.organization_id = teams.organization_id
          and p.user_id = (select auth.uid())
      ));
  end if;
end
$$;
