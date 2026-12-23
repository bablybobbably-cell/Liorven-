begin;

-- A global platform organization is a singleton controlled by the already-authorized
-- platform owner. Do not allow an arbitrary verified account to claim this role when
-- no active global_platform row exists (for example after suspension).
create or replace function public.create_organization_with_owner(
  p_name text,
  p_slug text,
  p_sport_focus text,
  p_organization_type text
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'private', 'auth'
as $function$
declare
  v_user_id uuid := auth.uid();
  v_org_id uuid;
begin
  if v_user_id is null then
    raise exception 'authentication_required' using errcode = '28000';
  end if;

  if p_name is null or char_length(btrim(p_name)) < 2 or char_length(p_name) > 160 then
    raise exception 'organization_name_required' using errcode = '22023';
  end if;

  if p_organization_type not in ('global_platform','academy','club') then
    raise exception 'invalid_organization_type' using errcode = '22023';
  end if;

  if not exists (
    select 1 from auth.users u
    where u.id = v_user_id and u.email_confirmed_at is not null
  ) then
    raise exception 'verified_email_required' using errcode = '42501';
  end if;

  -- Critical authorization: global platform ownership is never self-service.
  if p_organization_type = 'global_platform' and not private.is_platform_owner() then
    raise exception 'platform_owner_required' using errcode = '42501';
  end if;

  if p_organization_type = 'global_platform' and exists (
    select 1 from public.organizations
    where organization_type = 'global_platform' and status = 'active'
  ) then
    raise exception 'global_platform_already_exists' using errcode = '23505';
  end if;

  insert into public.organizations
    (name, slug, sport_focus, organization_type, created_by)
  values
    (btrim(p_name), nullif(btrim(coalesce(p_slug,'')), ''),
     nullif(btrim(coalesce(p_sport_focus,'')), ''), p_organization_type, v_user_id)
  returning id into v_org_id;

  insert into public.organization_members
    (organization_id, user_id, role, status, invited_by)
  values
    (v_org_id, v_user_id, 'org_admin', 'active', v_user_id);

  return v_org_id;
end;
$function$;

comment on function public.create_organization_with_owner(text,text,text,text) is
  'Creates club/academy organizations for verified accounts; global_platform creation is restricted to the existing platform owner.';

commit;
