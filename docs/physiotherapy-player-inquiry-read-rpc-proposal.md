# LIORVEN — secure physiotherapy inbox access

Status: **proposal only for the delegated-professional inbox**. No database changes were applied.

## Live-schema findings (read-only inspection, 2026-12-26)

- RLS is enabled on `public.platform_physiotherapy_inquiries`.
- The only direct-table policy is `platform_physiotherapy_inquiries_owner_all`; player and professional clients must not query the table directly.
- A player-facing RPC already exists: `public.get_my_physiotherapy_inquiries()`. It is `STABLE SECURITY DEFINER` with a fixed search path and returns only `id, subject, status, response, created_at`. Its predicate scopes rows to the requester or a guardian with `view_progress` permission.
- The player UI now uses that existing RPC and displays only the fields it actually returns. It does not attempt to read the table or infer a physiotherapist name.
- No professional-inbox RPC currently exists. The professional portal must not query the table directly.
- The table has `created_at` and `updated_at`, but no `responded_at` column. `updated_at` defaults to `now()` on insert; the current response function does not update it.

## Proposed SQL for the delegated-professional inbox

Review before applying. This is not applied to Supabase.

```sql
create or replace function public.respond_to_physiotherapy_inquiry(
  p_inquiry_id uuid,
  p_response text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required';
  end if;
  if char_length(btrim(p_response)) < 10 then
    raise exception 'professional_response_too_short';
  end if;

  update public.platform_physiotherapy_inquiries q
  set response = trim(p_response),
      status = 'answered',
      updated_at = now()
  from public.platform_physiotherapist_profiles p
  where q.id = p_inquiry_id
    and q.assigned_profile_id = p.id
    and p.user_id = auth.uid()
    and p.response_delegated
    and p.verification_status = 'verified';

  if not found then
    raise exception 'inquiry_not_assigned_to_delegated_physiotherapist';
  end if;
end;
$function$;

create or replace function public.get_my_assigned_physiotherapy_inquiries()
returns table (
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
set search_path = pg_catalog, public
as $function$
  select q.id, q.subject, q.question, q.status, q.response,
         q.created_at,
         case when q.response is not null then q.updated_at else null end,
         q.requester_is_minor
  from public.platform_physiotherapy_inquiries q
  join public.platform_physiotherapist_profiles p
    on p.id = q.assigned_profile_id
  where auth.uid() is not null
    and p.user_id = auth.uid()
    and p.verification_status = 'verified'
    and p.response_delegated = true
  order by q.created_at desc;
$function$;

revoke all on function public.get_my_assigned_physiotherapy_inquiries() from public;
revoke all on function public.get_my_assigned_physiotherapy_inquiries() from anon;
grant execute on function public.get_my_assigned_physiotherapy_inquiries() to authenticated;
```

## Verification required before applying

1. Confirm the RPC owner is a trusted database role and the function grants are limited to authenticated users.
2. Unrelated authenticated user: zero rows.
3. Delegated verified professional: sees only inquiries assigned to their own profile.
4. Non-delegated or unverified professional: zero rows.
5. Anonymous execution is denied.
6. Confirm the response RPC updates `updated_at` and the inbox RPC returns a response timestamp only after a reply exists.
7. Confirm no direct-table SELECT policy is added for players or professionals.

Do not apply this proposal to the live project until reviewed and explicitly approved.
