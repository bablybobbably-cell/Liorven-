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
