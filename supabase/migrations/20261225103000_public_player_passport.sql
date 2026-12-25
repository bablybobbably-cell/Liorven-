create or replace function public.get_public_player_passport(p_player_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_result jsonb;
begin
  select jsonb_build_object(
    'user_id', prf.id,
    'display_name', coalesce(nullif(btrim(prf.display_name), ''), 'لاعب LIORVEN'),
    'age', extract(year from age(current_date, pr.date_of_birth))::integer,
    'primary_position', pr.playing_position,
    'secondary_position', pr.secondary_position,
    'nationality', pr.nationality,
    'height_cm', pr.height_cm,
    'weight_kg', pr.weight_kg,
    'preferred_foot', pr.preferred_foot,
    'jersey_number', pr.jersey_number,
    'skills', coalesce((
      select jsonb_agg(jsonb_build_object('title', e.title, 'level', e.level) order by e.created_at desc)
      from public.player_profile_entries e
      where e.user_id = prf.id and e.entry_type = 'skill'
    ), '[]'::jsonb),
    'achievements', coalesce((
      select jsonb_agg(jsonb_build_object('title', e.title, 'year', e.year, 'organization', e.organization) order by e.created_at desc)
      from public.player_profile_entries e
      where e.user_id = prf.id and e.entry_type = 'achievement'
    ), '[]'::jsonb)
  )
  into v_result
  from public.profiles prf
  join public.player_records pr on pr.user_id = prf.id
  where prf.id = p_player_user_id
    and prf.profile_visibility = 'public'
    and pr.registration_status = 'approved'
    and pr.date_of_birth is not null
    and (
      extract(year from age(current_date, pr.date_of_birth)) >= 18
      or exists (
        select 1 from public.guardian_links gl
        where gl.player_user_id = prf.id
          and gl.status = 'active'
          and gl.can_public_profile = true
      )
    );

  return v_result;
end;
$function$;

revoke all on function public.get_public_player_passport(uuid) from public;
grant execute on function public.get_public_player_passport(uuid) to anon, authenticated;
