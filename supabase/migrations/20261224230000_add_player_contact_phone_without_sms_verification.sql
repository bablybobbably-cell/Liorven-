alter table public.player_records
  add column if not exists contact_phone text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'player_records_contact_phone_e164_check'
      and conrelid = 'public.player_records'::regclass
  ) then
    alter table public.player_records
      add constraint player_records_contact_phone_e164_check
      check (contact_phone is null or contact_phone ~ '^\+[1-9][0-9]{7,14});
  end if;
end
$$;

grant select (contact_phone) on public.player_records to authenticated;
grant update (contact_phone) on public.player_records to authenticated;);
  end if;
end
$$;

grant select (contact_phone) on public.player_records to authenticated;
grant update (contact_phone) on public.player_records to authenticated;