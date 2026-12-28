-- Require the authenticated guardian to be the actor who submits every inquiry for a minor.
-- A client-supplied boolean alone is never evidence of guardian consent.

create or replace function private.assert_player_inquiry_consent(
  p_player_id uuid,
  p_guardian_consent boolean
)
returns boolean
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  v_birth date;
  v_minor boolean;
  v_actor uuid := auth.uid();
begin
  if v_actor is null then
    raise exception 'authentication_required';
  end if;

  select pr.date_of_birth
    into v_birth
  from public.player_records pr
  where pr.user_id = p_player_id
    and pr.registration_status = 'approved';

  if not found then
    raise exception 'approved_player_record_required';
  end if;

  v_minor := v_birth > (current_date - interval '18 years')::date;

  if v_minor then
    if v_actor = p_player_id then
      raise exception 'guardian_must_submit_for_minor';
    end if;
    if not coalesce(p_guardian_consent, false) then
      raise exception 'guardian_consent_required';
    end if;
    if not private.guardian_has_player_permission(p_player_id, v_actor, 'view_progress') then
      raise exception 'active_guardian_permission_required';
    end if;
  elsif v_actor <> p_player_id then
    raise exception 'adult_player_must_submit_own_inquiry';
  end if;

  return v_minor;
end;
$function$;

revoke all on function private.assert_player_inquiry_consent(uuid, boolean) from public, anon, authenticated;

create or replace function public.submit_medical_inquiry(
  p_player_id uuid,
  p_professional_id uuid,
  p_subject text,
  p_message text,
  p_guardian_consent boolean
)
returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_minor boolean;
  v_id uuid;
begin
  v_minor := private.assert_player_inquiry_consent(p_player_id, p_guardian_consent);

  if not exists (
    select 1
    from public.platform_medical_professionals p
    where p.id = p_professional_id
      and p.verification_status = 'verified'
      and p.is_published
      and p.response_delegated
      and p.user_id is not null
  ) then
    raise exception 'selected_medical_professional_not_delegated';
  end if;

  insert into public.platform_medical_inquiries(
    player_user_id, requester_user_id, professional_id, subject, message,
    requester_is_minor, guardian_consent_confirmed
  )
  values (
    p_player_id, auth.uid(), p_professional_id, trim(p_subject), trim(p_message),
    v_minor, v_minor
  )
  returning id into v_id;

  return v_id;
end;
$function$;

create or replace function public.submit_physiotherapy_inquiry(
  p_player_id uuid,
  p_profile_id uuid,
  p_subject text,
  p_question text,
  p_guardian_consent boolean
)
returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_minor boolean;
  v_id uuid;
begin
  v_minor := private.assert_player_inquiry_consent(p_player_id, p_guardian_consent);

  if not exists (
    select 1
    from public.platform_physiotherapist_profiles p
    where p.id = p_profile_id
      and p.verification_status = 'verified'
      and p.response_delegated
      and p.user_id is not null
  ) then
    raise exception 'selected_physiotherapist_not_delegated';
  end if;

  insert into public.platform_physiotherapy_inquiries(
    requester_id, player_user_id, subject, question, requester_is_minor,
    guardian_consent_confirmed, assigned_profile_id, status
  )
  values (
    auth.uid(), p_player_id, trim(p_subject), trim(p_question), v_minor,
    v_minor, p_profile_id, 'assigned'
  )
  returning id into v_id;

  return v_id;
end;
$function$;

create or replace function public.submit_private_support_inquiry_to_professional(
  p_player_id uuid,
  p_network_type text,
  p_profile_id uuid,
  p_subject text,
  p_message text,
  p_consent boolean,
  p_guardian_consent boolean
)
returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_minor boolean;
  v_id uuid;
begin
  if not coalesce(p_consent, false) then
    raise exception 'explicit_consent_required';
  end if;

  v_minor := private.assert_player_inquiry_consent(p_player_id, p_guardian_consent);

  if not exists (
    select 1
    from public.platform_support_professionals p
    where p.id = p_profile_id
      and p.network_type = p_network_type
      and p.verification_status = 'verified'
      and p.is_published
      and p.response_delegated
      and p.linked_user_id is not null
  ) then
    raise exception 'selected_professional_not_delegated';
  end if;

  insert into public.platform_support_private_inquiries(
    player_user_id, requester_user_id, network_type, assigned_profile_id,
    subject, message, guardian_consent_confirmed
  )
  values (
    p_player_id, auth.uid(), p_network_type, p_profile_id,
    trim(p_subject), trim(p_message), v_minor
  )
  returning id into v_id;

  return v_id;
end;
$function$;

create or replace function public.submit_public_support_post(
  p_player_id uuid,
  p_network_type text,
  p_subject text,
  p_message text,
  p_public_consent boolean,
  p_guardian_consent boolean
)
returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_minor boolean;
  v_id uuid;
begin
  if not coalesce(p_public_consent, false) then
    raise exception 'public_consent_required';
  end if;

  v_minor := private.assert_player_inquiry_consent(p_player_id, p_guardian_consent);

  insert into public.platform_support_public_posts(
    player_user_id, requester_user_id, network_type, subject, message,
    guardian_consent_confirmed
  )
  values (
    p_player_id, auth.uid(), p_network_type, trim(p_subject), trim(p_message),
    v_minor
  )
  returning id into v_id;

  return v_id;
end;
$function$;

-- Defense in depth: the player account itself cannot claim guardian consent.
alter table public.platform_medical_inquiries
  add constraint medical_guardian_consent_actor_check
  check (not guardian_consent_confirmed or requester_user_id <> player_user_id);

alter table public.platform_physiotherapy_inquiries
  add constraint physio_guardian_consent_actor_check
  check (not guardian_consent_confirmed or requester_id is distinct from player_user_id);

alter table public.platform_support_private_inquiries
  add constraint support_private_guardian_consent_actor_check
  check (not guardian_consent_confirmed or requester_user_id <> player_user_id);

alter table public.platform_support_public_posts
  add constraint support_public_guardian_consent_actor_check
  check (not guardian_consent_confirmed or requester_user_id <> player_user_id);

comment on function private.assert_player_inquiry_consent(uuid, boolean)
  is 'Server-side per-inquiry consent gate: minor inquiries require an authenticated active guardian with player permission; adults must submit for themselves.';
