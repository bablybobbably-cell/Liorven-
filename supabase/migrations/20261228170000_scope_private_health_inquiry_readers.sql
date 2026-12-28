-- Private health/support inquiries are visible only to their requester and the player concerned.
-- A separate guardian's progress permission does not grant access to private health correspondence.

create or replace function public.get_my_medical_inquiries()
returns table(id uuid, subject text, status text, response text, created_at timestamptz)
language sql
stable
security definer
set search_path to 'pg_catalog', 'public'
as $function$
  select q.id, q.subject, q.status, q.response, q.created_at
  from public.platform_medical_inquiries q
  where q.requester_user_id = auth.uid()
     or q.player_user_id = auth.uid()
  order by q.created_at desc;
$function$;

create or replace function public.get_my_physiotherapy_inquiries()
returns table(id uuid, subject text, status text, response text, created_at timestamptz)
language sql
stable
security definer
set search_path to 'pg_catalog', 'public'
as $function$
  select q.id, q.subject, q.status, q.response, q.created_at
  from public.platform_physiotherapy_inquiries q
  where q.requester_id = auth.uid()
     or q.player_user_id = auth.uid()
  order by q.created_at desc;
$function$;

create or replace function public.get_my_private_support_replies(p_network_type text)
returns table(id uuid, subject text, status text, professional_response text, professional_responded_at timestamptz)
language sql
stable
security definer
set search_path to 'pg_catalog', 'public'
as $function$
  select q.id, q.subject, q.status, q.professional_response, q.professional_responded_at
  from public.platform_support_private_inquiries q
  where q.network_type = p_network_type
    and (
      q.requester_user_id = auth.uid()
      or q.player_user_id = auth.uid()
    )
  order by q.created_at desc;
$function$;

-- An unpublished physiotherapist must not appear as selectable or accept/respond to inquiries.
create or replace function public.get_delegated_physiotherapists()
returns table(id uuid, full_name text, city text, specialty text, qualifications text, experience_years smallint)
language sql
stable
security definer
set search_path to 'pg_catalog', 'public'
as $function$
  select p.id, p.full_name, p.city, p.specialty, p.qualifications, p.experience_years
  from public.platform_physiotherapist_profiles p
  where p.verification_status = 'verified'
    and p.is_published
    and p.response_delegated
    and p.user_id is not null
  order by p.full_name;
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
      and p.is_published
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

create or replace function public.respond_to_physiotherapy_inquiry(
  p_inquiry_id uuid,
  p_response text
)
returns void
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $function$
begin
  if char_length(btrim(p_response)) < 10 then
    raise exception 'professional_response_too_short';
  end if;

  update public.platform_physiotherapy_inquiries q
  set response = trim(p_response), status = 'answered', updated_at = now()
  from public.platform_physiotherapist_profiles p
  where q.id = p_inquiry_id
    and q.assigned_profile_id = p.id
    and p.user_id = auth.uid()
    and p.response_delegated
    and p.verification_status = 'verified'
    and p.is_published;

  if not found then
    raise exception 'inquiry_not_assigned_to_delegated_physiotherapist';
  end if;
end;
$function$;
