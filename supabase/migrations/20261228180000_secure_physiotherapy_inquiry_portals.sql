-- Restore secure player and professional access to assigned physiotherapy inquiries.
-- The underlying table remains owner-only; both portals use scoped SECURITY DEFINER RPCs.

alter table public.platform_physiotherapy_inquiries
  add column if not exists responded_at timestamptz;

create or replace function public.get_my_player_physiotherapy_inquiries()
returns table(
  id uuid,
  subject text,
  question text,
  status text,
  response text,
  created_at timestamptz,
  responded_at timestamptz,
  assigned_profile_id uuid
)
language sql
stable
security definer
set search_path to 'pg_catalog', 'public'
as $function$
  select q.id, q.subject, q.question, q.status, q.response,
         q.created_at, q.responded_at, q.assigned_profile_id
  from public.platform_physiotherapy_inquiries q
  where auth.uid() is not null
    and (q.requester_id = auth.uid() or q.player_user_id = auth.uid())
  order by q.created_at desc;
$function$;

revoke all on function public.get_my_player_physiotherapy_inquiries() from public, anon;
grant execute on function public.get_my_player_physiotherapy_inquiries() to authenticated;

create or replace function public.get_my_assigned_physiotherapy_inquiries()
returns table(
  id uuid,
  subject text,
  question text,
  status text,
  response text,
  created_at timestamptz,
  responded_at timestamptz,
  requester_is_minor boolean
)
language sql
stable
security definer
set search_path to 'pg_catalog', 'public'
as $function$
  select q.id, q.subject, q.question, q.status, q.response,
         q.created_at, q.responded_at, q.requester_is_minor
  from public.platform_physiotherapy_inquiries q
  join public.platform_physiotherapist_profiles p
    on p.id = q.assigned_profile_id
  where auth.uid() is not null
    and p.user_id = auth.uid()
    and p.response_delegated
    and p.verification_status = 'verified'
  order by q.created_at desc;
$function$;

revoke all on function public.get_my_assigned_physiotherapy_inquiries() from public, anon;
grant execute on function public.get_my_assigned_physiotherapy_inquiries() to authenticated;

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
  if p_response is null or char_length(btrim(p_response)) < 10 then
    raise exception 'professional_response_too_short';
  end if;

  update public.platform_physiotherapy_inquiries q
  set response = trim(p_response),
      status = 'answered',
      responded_at = now(),
      updated_at = now()
  from public.platform_physiotherapist_profiles p
  where q.id = p_inquiry_id
    and q.assigned_profile_id = p.id
    and p.user_id = auth.uid()
    and p.response_delegated
    and p.verification_status = 'verified'
    and q.status in ('new', 'assigned');

  if not found then
    raise exception 'inquiry_not_assigned_or_not_open_for_delegated_physiotherapist';
  end if;
end;
$function$;

revoke all on function public.respond_to_physiotherapy_inquiry(uuid, text) from public, anon;
grant execute on function public.respond_to_physiotherapy_inquiry(uuid, text) to authenticated;

notify pgrst, 'reload schema';

-- Keep the portal's minor/adult flag exactly aligned with the server's 18th-birthday boundary.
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
      or private.guardian_has_player_permission(pr.user_id, auth.uid(), 'view_progress')
    )
  order by p.display_name;
$function$;

revoke all on function public.get_my_physiotherapy_players() from public, anon;
grant execute on function public.get_my_physiotherapy_players() to authenticated;
