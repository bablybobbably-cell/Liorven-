-- Adult health inquiries are controlled by the adult player, not general progress delegation.
create or replace function public.get_my_physiotherapy_players()
returns table(player_id uuid, full_name text, is_minor boolean)
language sql
stable
security definer
set search_path to 'pg_catalog', 'public', 'private'
as $function$
  select pr.user_id,
         coalesce(p.display_name, 'ملف اللاعب'),
         (pr.date_of_birth > (current_date - interval '18 years')::date)
  from public.player_records pr
  join public.profiles p on p.id = pr.user_id
  where pr.registration_status = 'approved'
    and (
      pr.user_id = auth.uid()
      or (
        pr.date_of_birth > (current_date - interval '18 years')::date
        and private.guardian_has_player_permission(pr.user_id, auth.uid(), 'view_progress')
      )
    )
  order by p.display_name;
$function$;

revoke all on function public.get_my_physiotherapy_players() from public, anon;
grant execute on function public.get_my_physiotherapy_players() to authenticated;
notify pgrst, 'reload schema';
