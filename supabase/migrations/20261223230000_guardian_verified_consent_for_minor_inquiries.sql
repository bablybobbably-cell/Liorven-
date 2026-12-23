-- Require a real authenticated guardian action for every minor health/support request.
-- Existing inquiry tables are empty in the live database at the time this migration was authored.
-- No production execution is performed by this commit.

alter table public.platform_medical_inquiries
  add column if not exists guardian_consent_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists guardian_consent_at timestamptz;

alter table public.platform_physiotherapy_inquiries
  add column if not exists guardian_consent_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists guardian_consent_at timestamptz;

alter table public.platform_support_private_inquiries
  add column if not exists requester_is_minor boolean not null default false,
  add column if not exists guardian_consent_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists guardian_consent_at timestamptz;

alter table public.platform_support_public_posts
  add column if not exists requester_is_minor boolean not null default false,
  add column if not exists guardian_consent_by_user_id uuid references auth.users(id) on delete set null,
  add column if not exists guardian_consent_at timestamptz;

alter table public.platform_medical_inquiries
  drop constraint if exists medical_minor_guardian_consent_audit_check;
alter table public.platform_medical_inquiries
  add constraint medical_minor_guardian_consent_audit_check
  check (not requester_is_minor or
    (guardian_consent_confirmed and guardian_consent_by_user_id is not null and guardian_consent_at is not null));

alter table public.platform_physiotherapy_inquiries
  drop constraint if exists physiotherapy_minor_guardian_consent_audit_check;
alter table public.platform_physiotherapy_inquiries
  add constraint physiotherapy_minor_guardian_consent_audit_check
  check (not requester_is_minor or
    (guardian_consent_confirmed and guardian_consent_by_user_id is not null and guardian_consent_at is not null));

alter table public.platform_support_private_inquiries
  drop constraint if exists private_support_minor_guardian_consent_audit_check;
alter table public.platform_support_private_inquiries
  add constraint private_support_minor_guardian_consent_audit_check
  check (not requester_is_minor or
    (guardian_consent_confirmed and guardian_consent_by_user_id is not null and guardian_consent_at is not null));

alter table public.platform_support_public_posts
  drop constraint if exists public_support_minor_guardian_consent_audit_check;
alter table public.platform_support_public_posts
  add constraint public_support_minor_guardian_consent_audit_check
  check (not requester_is_minor or
    (guardian_consent_confirmed and guardian_consent_by_user_id is not null and guardian_consent_at is not null));

create or replace function public.submit_medical_inquiry(
  p_player_id uuid, p_professional_id uuid, p_subject text, p_message text, p_guardian_consent boolean
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_birth date;
  v_minor boolean;
  v_allowed boolean;
  v_id uuid;
  v_consent_by uuid;
  v_consent_at timestamptz;
begin
  if auth.uid() is null then raise exception 'authentication_required'; end if;
  select date_of_birth into v_birth
  from public.player_records
  where user_id=p_player_id and registration_status='approved';
  if not found then raise exception 'approved_player_record_required'; end if;

  v_minor := v_birth > (current_date - interval '18 years')::date;
  if v_minor then
    if p_player_id=auth.uid() then raise exception 'guardian_must_submit_for_minor'; end if;
    if not exists (
      select 1 from public.guardian_links gl
      where gl.player_user_id=p_player_id
        and gl.guardian_user_id=auth.uid()
        and gl.status='active'
    ) then raise exception 'active_guardian_link_required'; end if;
    if not coalesce(p_guardian_consent,false) then raise exception 'guardian_consent_required'; end if;
    v_consent_by := auth.uid();
    v_consent_at := now();
  else
    v_allowed := p_player_id=auth.uid()
      or private.guardian_has_player_permission(p_player_id,auth.uid(),'view_progress');
    if not v_allowed then raise exception 'player_or_delegated_guardian_required'; end if;
  end if;

  if not exists (
    select 1 from public.platform_medical_professionals p
    where p.id=p_professional_id and p.verification_status='verified'
      and p.is_published and p.response_delegated and p.user_id is not null
  ) then raise exception 'selected_medical_professional_not_delegated'; end if;

  insert into public.platform_medical_inquiries(
    player_user_id,requester_user_id,professional_id,subject,message,
    requester_is_minor,guardian_consent_confirmed,guardian_consent_by_user_id,guardian_consent_at
  ) values (
    p_player_id,auth.uid(),p_professional_id,trim(p_subject),trim(p_message),
    v_minor,v_minor,v_consent_by,v_consent_at
  ) returning id into v_id;
  return v_id;
end;
$function$;

create or replace function public.submit_physiotherapy_inquiry(
  p_player_id uuid, p_profile_id uuid, p_subject text, p_question text, p_guardian_consent boolean
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_birth date;
  v_minor boolean;
  v_allowed boolean;
  v_id uuid;
  v_consent_by uuid;
  v_consent_at timestamptz;
begin
  if auth.uid() is null then raise exception 'authentication_required'; end if;
  select date_of_birth into v_birth
  from public.player_records
  where user_id=p_player_id and registration_status='approved';
  if not found then raise exception 'approved_player_record_required'; end if;

  v_minor := v_birth > (current_date - interval '18 years')::date;
  if v_minor then
    if p_player_id=auth.uid() then raise exception 'guardian_must_submit_for_minor'; end if;
    if not exists (
      select 1 from public.guardian_links gl
      where gl.player_user_id=p_player_id
        and gl.guardian_user_id=auth.uid()
        and gl.status='active'
    ) then raise exception 'active_guardian_link_required'; end if;
    if not coalesce(p_guardian_consent,false) then raise exception 'guardian_consent_required'; end if;
    v_consent_by := auth.uid();
    v_consent_at := now();
  else
    v_allowed := p_player_id=auth.uid()
      or private.guardian_has_player_permission(p_player_id,auth.uid(),'view_progress');
    if not v_allowed then raise exception 'player_or_delegated_guardian_required'; end if;
  end if;

  if not exists (
    select 1 from public.platform_physiotherapist_profiles p
    where p.id=p_profile_id and p.verification_status='verified'
      and p.response_delegated and p.user_id is not null
  ) then raise exception 'selected_physiotherapist_not_delegated'; end if;

  insert into public.platform_physiotherapy_inquiries(
    requester_id,player_user_id,subject,question,requester_is_minor,
    guardian_consent_confirmed,guardian_consent_by_user_id,guardian_consent_at,
    assigned_profile_id,status
  ) values (
    auth.uid(),p_player_id,trim(p_subject),trim(p_question),v_minor,
    v_minor,v_consent_by,v_consent_at,p_profile_id,'assigned'
  ) returning id into v_id;
  return v_id;
end;
$function$;

create or replace function public.submit_private_support_inquiry_to_professional(
  p_player_id uuid, p_network_type text, p_profile_id uuid, p_subject text,
  p_message text, p_consent boolean, p_guardian_consent boolean
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_birth date;
  v_minor boolean;
  v_id uuid;
  v_allowed boolean;
  v_consent_by uuid;
  v_consent_at timestamptz;
begin
  if auth.uid() is null then raise exception 'authentication_required'; end if;
  if not coalesce(p_consent,false) then raise exception 'explicit_consent_required'; end if;

  select date_of_birth into v_birth
  from public.player_records
  where user_id=p_player_id and registration_status='approved';
  if not found then raise exception 'approved_player_record_required'; end if;

  v_minor := v_birth > (current_date - interval '18 years')::date;
  if v_minor then
    if p_player_id=auth.uid() then raise exception 'guardian_must_submit_for_minor'; end if;
    if not exists (
      select 1 from public.guardian_links gl
      where gl.player_user_id=p_player_id
        and gl.guardian_user_id=auth.uid()
        and gl.status='active'
    ) then raise exception 'active_guardian_link_required'; end if;
    if not coalesce(p_guardian_consent,false) then raise exception 'guardian_consent_required'; end if;
    v_consent_by := auth.uid();
    v_consent_at := now();
  else
    v_allowed := p_player_id=auth.uid()
      or private.guardian_has_player_permission(p_player_id,auth.uid(),'view_progress');
    if not v_allowed then raise exception 'player_or_delegated_guardian_required'; end if;
  end if;

  if not exists (
    select 1 from public.platform_support_professionals p
    where p.id=p_profile_id and p.network_type=p_network_type
      and p.verification_status='verified' and p.is_published
      and p.response_delegated and p.linked_user_id is not null
  ) then raise exception 'selected_professional_not_delegated'; end if;

  insert into public.platform_support_private_inquiries(
    player_user_id,requester_user_id,network_type,assigned_profile_id,subject,message,
    requester_is_minor,guardian_consent_confirmed,guardian_consent_by_user_id,guardian_consent_at
  ) values (
    p_player_id,auth.uid(),p_network_type,p_profile_id,trim(p_subject),trim(p_message),
    v_minor,v_minor,v_consent_by,v_consent_at
  ) returning id into v_id;
  return v_id;
end;
$function$;

create or replace function public.submit_public_support_post(
  p_player_id uuid, p_network_type text, p_subject text, p_message text,
  p_public_consent boolean, p_guardian_consent boolean
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_birth date;
  v_minor boolean;
  v_id uuid;
  v_allowed boolean;
  v_consent_by uuid;
  v_consent_at timestamptz;
begin
  if auth.uid() is null then raise exception 'authentication_required'; end if;
  if not coalesce(p_public_consent,false) then raise exception 'public_consent_required'; end if;

  select date_of_birth into v_birth
  from public.player_records
  where user_id=p_player_id and registration_status='approved';
  if not found then raise exception 'approved_player_record_required'; end if;

  v_minor := v_birth > (current_date - interval '18 years')::date;
  if v_minor then
    if p_player_id=auth.uid() then raise exception 'guardian_must_submit_for_minor'; end if;
    if not exists (
      select 1 from public.guardian_links gl
      where gl.player_user_id=p_player_id
        and gl.guardian_user_id=auth.uid()
        and gl.status='active'
    ) then raise exception 'active_guardian_link_required'; end if;
    if not coalesce(p_guardian_consent,false) then raise exception 'guardian_consent_required'; end if;
    v_consent_by := auth.uid();
    v_consent_at := now();
  else
    v_allowed := p_player_id=auth.uid()
      or private.guardian_has_player_permission(p_player_id,auth.uid(),'view_progress');
    if not v_allowed then raise exception 'player_or_delegated_guardian_required'; end if;
  end if;

  insert into public.platform_support_public_posts(
    player_user_id,requester_user_id,network_type,subject,message,
    requester_is_minor,guardian_consent_confirmed,guardian_consent_by_user_id,guardian_consent_at
  ) values (
    p_player_id,auth.uid(),p_network_type,trim(p_subject),trim(p_message),
    v_minor,v_minor,v_consent_by,v_consent_at
  ) returning id into v_id;
  return v_id;
end;
$function$;

comment on column public.platform_medical_inquiries.guardian_consent_by_user_id is
  'Authenticated guardian account that submitted consent for this minor inquiry.';
comment on column public.platform_medical_inquiries.guardian_consent_at is
  'Server timestamp for guardian consent; never accepted from client input.';
comment on column public.platform_physiotherapy_inquiries.guardian_consent_by_user_id is
  'Authenticated guardian account that submitted consent for this minor inquiry.';
comment on column public.platform_physiotherapy_inquiries.guardian_consent_at is
  'Server timestamp for guardian consent; never accepted from client input.';
comment on column public.platform_support_private_inquiries.guardian_consent_by_user_id is
  'Authenticated guardian account that submitted consent for this minor inquiry.';
comment on column public.platform_support_public_posts.guardian_consent_by_user_id is
  'Authenticated guardian account that submitted consent for this minor post.';
