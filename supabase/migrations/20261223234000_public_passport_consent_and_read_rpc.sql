begin;

-- Explicit consent controls for public player passports.
-- Public RPC returns only a narrow, approved set of football-profile fields.
-- Direct table access remains revoked; no production execution is performed here.

alter table public.player_passport_profiles
  add column if not exists public_passport_consent_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists public_passport_consent_revoked_at timestamptz;

alter table public.player_passport_profiles
  drop constraint if exists player_passport_profiles_consent_audit_check;
alter table public.player_passport_profiles
  add constraint player_passport_profiles_consent_audit_check
  check (
    not public_passport_enabled
    or public_passport_consent_at is not null
  );

create or replace function public.set_player_public_passport_consent(
  p_player_user_id uuid,
  p_enabled boolean
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_uid uuid := auth.uid();
  v_birth date;
  v_minor boolean;
  v_allowed boolean := false;
  v_slug text;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_player_user_id is null or p_enabled is null then
    raise exception 'player_and_consent_choice_required' using errcode='22023';
  end if;

  select date_of_birth into v_birth
  from public.player_records
  where user_id=p_player_user_id;
  if not found then
    raise exception 'player_record_not_found' using errcode='P0002';
  end if;

  -- Treat an unknown birth date as a minor for consent purposes: the player may still withdraw sharing, but cannot self-enable a public passport.
  v_minor := coalesce(v_birth > (current_date - interval '18 years')::date, true);
  if v_minor then
    -- A minor may withdraw public sharing, but only an authorized guardian may enable it.
    v_allowed := (not p_enabled and v_uid=p_player_user_id)
      or private.guardian_has_player_permission(p_player_user_id,v_uid,'assist_registration');
  else
    -- After adulthood, only the player or a guardian with explicit delegated permission may act.
    v_allowed := v_uid=p_player_user_id
      or private.guardian_has_player_permission(p_player_user_id,v_uid,'assist_registration');
  end if;

  if not v_allowed then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  if p_enabled then
    insert into public.player_passport_profiles as current_profile(
      player_user_id,public_passport_slug,public_passport_enabled,
      public_passport_consent_at,public_passport_consent_by_user_id,
      public_passport_consent_revoked_at,updated_at
    ) values (
      p_player_user_id,
      'p-' || substr(replace(gen_random_uuid()::text,'-',''),1,20),
      true,now(),v_uid,null,now()
    )
    on conflict (player_user_id) do update
      set public_passport_slug=coalesce(current_profile.public_passport_slug,excluded.public_passport_slug),
          public_passport_enabled=true,
          public_passport_consent_at=now(),
          public_passport_consent_by_user_id=v_uid,
          public_passport_consent_revoked_at=null,
          updated_at=now()
    returning public_passport_slug into v_slug;
  else
    update public.player_passport_profiles
    set public_passport_enabled=false,
        public_passport_consent_revoked_at=now(),
        updated_at=now()
    where player_user_id=p_player_user_id
    returning public_passport_slug into v_slug;
  end if;

  insert into private.audit_events(actor_user_id,entity_type,entity_id,event_type,details)
  values(
    v_uid,'player_passport',p_player_user_id::text,
    case when p_enabled then 'public_passport_consent_granted' else 'public_passport_consent_revoked' end,
    jsonb_build_object('enabled',p_enabled,'actor_user_id',v_uid,'is_minor',v_minor)
  );

  return case when p_enabled then v_slug else null end;
end;
$function$;

create or replace function public.get_public_player_passport(p_slug text)
returns table(
  passport_slug text,
  display_name text,
  playing_position text,
  preferred_foot text,
  height_cm smallint,
  weight_kg numeric,
  country_code text,
  age_band text,
  is_verified boolean,
  verified_at timestamptz
)
language sql
stable
security definer
set search_path to 'pg_catalog', 'public'
as $function$
  select
    ppp.public_passport_slug,
    coalesce(nullif(btrim(p.display_name),''),'LIORVEN Player'),
    pr.playing_position,
    pr.preferred_foot,
    pr.height_cm,
    pr.weight_kg,
    pr.country_code::text,
    case
      when pr.date_of_birth is null then 'Not specified'
      when pr.date_of_birth > (current_date - interval '13 years')::date then 'U13'
      when pr.date_of_birth > (current_date - interval '15 years')::date then 'U15'
      when pr.date_of_birth > (current_date - interval '17 years')::date then 'U17'
      when pr.date_of_birth > (current_date - interval '19 years')::date then 'U19'
      else 'Senior'
    end,
    (ppp.verified_passport_status='verified'),
    case when ppp.verified_passport_status='verified' then ppp.verified_passport_at else null end
  from public.player_passport_profiles ppp
  join public.player_records pr on pr.user_id=ppp.player_user_id
  left join public.profiles p on p.id=ppp.player_user_id
  where ppp.public_passport_slug=p_slug
    and ppp.public_passport_enabled=true
    and ppp.public_passport_consent_at is not null
    and ppp.public_passport_consent_by_user_id is not null
    and pr.registration_status='approved'
  limit 1;
$function$;

revoke all on function public.set_player_public_passport_consent(uuid,boolean) from public, anon, authenticated;
grant execute on function public.set_player_public_passport_consent(uuid,boolean) to authenticated;

revoke all on function public.get_public_player_passport(text) from public, anon, authenticated;
grant execute on function public.get_public_player_passport(text) to anon, authenticated;

comment on function public.get_public_player_passport(text) is
  'Publicly returns only the consented, approved football-profile subset; never returns biography, DOB, contact, guardian, or private verification documents.';

commit;
