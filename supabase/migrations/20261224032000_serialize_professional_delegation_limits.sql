begin;

-- Serialize owner changes to the capped medical and physiotherapy responder
-- networks. Without a transaction-scoped lock, two concurrent enables can both
-- observe the same count and exceed the configured cap.
create or replace function public.set_medical_professional_response_delegation(
  p_profile_id uuid,
  p_enabled boolean
) returns void
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_limit integer;
  v_count integer;
begin
  if not private.is_platform_owner() then
    raise exception 'not_authorized';
  end if;

  -- Lock this network for the duration of the transaction.
  perform pg_advisory_xact_lock(714201, 1);

  if p_enabled then
    select max_delegated_responders
      into v_limit
    from public.platform_medical_network_settings
    where id=1;

    select count(*)
      into v_count
    from public.platform_medical_professionals
    where response_delegated and id<>p_profile_id;

    if v_count >= coalesce(v_limit,20) then
      raise exception 'delegation_limit_reached';
    end if;

    update public.platform_medical_professionals
       set response_delegated=true,
           response_delegated_at=now(),
           updated_at=now()
     where id=p_profile_id
       and verification_status='verified'
       and is_published
       and user_id is not null;

    if not found then
      raise exception 'profile_must_be_verified_published_and_linked';
    end if;
  else
    update public.platform_medical_professionals
       set response_delegated=false,
           response_delegated_at=null,
           updated_at=now()
     where id=p_profile_id;

    if not found then
      raise exception 'profile_not_found';
    end if;
  end if;
end;
$function$;

create or replace function public.set_physiotherapist_response_delegation(
  p_profile_id uuid,
  p_enabled boolean
) returns void
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
declare
  v_limit integer;
  v_count integer;
begin
  if not private.is_platform_owner() then
    raise exception 'not_authorized';
  end if;

  perform pg_advisory_xact_lock(714201, 2);

  if p_enabled then
    select max_delegated_responders
      into v_limit
    from public.platform_physiotherapy_settings
    where id=1;

    select count(*)
      into v_count
    from public.platform_physiotherapist_profiles
    where response_delegated and id<>p_profile_id;

    if v_count >= coalesce(v_limit,20) then
      raise exception 'delegation_limit_reached';
    end if;

    update public.platform_physiotherapist_profiles
       set response_delegated=true,
           response_delegated_at=now(),
           updated_at=now()
     where id=p_profile_id
       and verification_status='verified'
       and user_id is not null;

    if not found then
      raise exception 'profile_must_be_verified_and_linked';
    end if;
  else
    update public.platform_physiotherapist_profiles
       set response_delegated=false,
           response_delegated_at=null,
           updated_at=now()
     where id=p_profile_id;

    if not found then
      raise exception 'profile_not_found';
    end if;
  end if;
end;
$function$;

create or replace function public.set_physiotherapy_delegation_limit(
  p_limit integer
) returns void
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
begin
  if not private.is_platform_owner() then
    raise exception 'not_authorized';
  end if;

  if p_limit is null or p_limit<0 or p_limit>500 then
    raise exception 'invalid_limit';
  end if;

  -- Serialize limit changes with enable/disable operations.
  perform pg_advisory_xact_lock(714201, 2);

  if (
    select count(*)
    from public.platform_physiotherapist_profiles
    where response_delegated
  ) > p_limit then
    raise exception 'limit_below_current_delegated_count';
  end if;

  update public.platform_physiotherapy_settings
     set max_delegated_responders=p_limit,
         updated_at=now()
   where id=1;

  if not found then
    raise exception 'physiotherapy_settings_not_found';
  end if;
end;
$function$;

comment on function public.set_medical_professional_response_delegation(uuid,boolean) is
  'Platform-owner-only responder delegation serialized by transaction-scoped advisory lock to enforce the configured network cap.';
comment on function public.set_physiotherapist_response_delegation(uuid,boolean) is
  'Platform-owner-only responder delegation serialized by transaction-scoped advisory lock to enforce the configured network cap.';
comment on function public.set_physiotherapy_delegation_limit(integer) is
  'Platform-owner-only physiotherapy responder cap update serialized with responder delegation operations.';

commit;
