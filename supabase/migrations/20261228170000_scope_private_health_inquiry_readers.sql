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
