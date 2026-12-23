-- LIORVEN player-facing passport settings RPC.
-- Returns only consent and verification state to the player or an authorized guardian.
-- Does not expose DOB, contact details, guardian data, or evidence paths.

begin;

create or replace function public.get_player_passport_settings(
  p_player_user_id uuid
) returns table(
  public_passport_enabled boolean,
  public_passport_slug text,
  verified_passport_status text,
  verified_passport_at timestamptz
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_player_user_id is null then
    raise exception 'player_required' using errcode='22023';
  end if;
  if not (
    auth.uid() = p_player_user_id
    or private.guardian_has_player_permission(p_player_user_id,auth.uid(),'assist_registration')
    or private.is_platform_owner()
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  return query
  select
    coalesce(ppp.public_passport_enabled,false),
    case when ppp.public_passport_enabled then ppp.public_passport_slug else null end,
    coalesce(ppp.verified_passport_status,'not_requested'),
    ppp.verified_passport_at
  from public.player_records pr
  left join public.player_passport_profiles ppp
    on ppp.player_user_id=pr.user_id
  where pr.user_id=p_player_user_id
  limit 1;

  if not found then
    raise exception 'player_record_not_found' using errcode='P0002';
  end if;
end;
$function$;

revoke all on function public.get_player_passport_settings(uuid) from public,anon,authenticated;
grant execute on function public.get_player_passport_settings(uuid) to authenticated;

comment on function public.get_player_passport_settings(uuid) is
  'Returns only public-passport consent and verified status to the player, an authorized guardian, or platform owner.';

commit;
