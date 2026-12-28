-- Allow each authenticated user to list only their own active Auth sessions.
create or replace function public.list_my_sessions()
returns table(
  session_id uuid,
  created_at timestamptz,
  last_refreshed_at timestamp,
  expires_at timestamptz,
  assurance_level text,
  device_label text,
  is_current boolean
)
language sql
stable
security definer
set search_path = ''
as $function$
  select * from private.list_my_sessions();
$function$;

revoke all on function public.list_my_sessions() from public, anon, authenticated;
grant execute on function public.list_my_sessions() to authenticated;

notify pgrst, 'reload schema';
