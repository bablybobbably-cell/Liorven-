-- Guardian-facing, permission-scoped directory for passport actions.
-- Only guardians explicitly delegated assist_registration can discover/manage a minor's passport.

begin;

create or replace function public.list_guardian_passport_players()
returns table(
  player_user_id uuid,
  display_name text,
  is_minor boolean
)
language sql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
  select
    pr.user_id,
    coalesce(nullif(btrim(p.display_name),''),'ملف اللاعب'),
    coalesce(pr.date_of_birth > (current_date - interval '18 years')::date, true)
  from public.player_records pr
  left join public.profiles p on p.id=pr.user_id
  where pr.registration_status='approved'
    and pr.user_id <> auth.uid()
    and private.guardian_has_player_permission(pr.user_id,auth.uid(),'assist_registration')
  order by p.display_name nulls last;
$function$;

create or replace function public.list_guardian_passport_affiliations(
  p_player_user_id uuid
)
returns table(
  organization_id uuid,
  organization_name text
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
  if p_player_user_id is null
     or not private.guardian_has_player_permission(p_player_user_id,auth.uid(),'assist_registration') then
    raise exception 'authorized_guardian_permission_required' using errcode='42501';
  end if;

  return query
  select distinct o.id,o.name
  from public.player_affiliations pa
  join public.organizations o on o.id=pa.organization_id
  where pa.player_user_id=p_player_user_id
    and pa.status='active'
    and pa.ended_at is null
    and o.status='active'
    and o.organization_type in ('club','academy')
  order by o.name;
end;
$function$;

revoke all on function public.list_guardian_passport_players() from public,anon,authenticated;
grant execute on function public.list_guardian_passport_players() to authenticated;

revoke all on function public.list_guardian_passport_affiliations(uuid) from public,anon,authenticated;
grant execute on function public.list_guardian_passport_affiliations(uuid) to authenticated;

comment on function public.list_guardian_passport_players() is
  'Lists only approved player records for whom the authenticated guardian has assist_registration permission.';
comment on function public.list_guardian_passport_affiliations(uuid) is
  'Lists active club/academy affiliations only after server-side guardian assist_registration authorization.';

commit;
