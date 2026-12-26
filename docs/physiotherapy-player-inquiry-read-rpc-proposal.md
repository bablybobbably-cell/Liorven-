# LIORVEN — secure physiotherapy inquiry access

Status: **implementation proposal only**. The live database has been inspected read-only; no schema changes have been applied.

## Verified live schema

- RLS is enabled on `public.platform_physiotherapy_inquiries` and `public.platform_physiotherapist_profiles`.
- Each table currently has only its owner-only `FOR ALL` policy.
- Authenticated currently has table-level SELECT grants on both tables, so adding a broad SELECT policy would expose every column of matching inquiry rows. **Do not add a professional SELECT policy to the table.**
- A player-facing RPC already exists: `public.get_my_physiotherapy_inquiries()`. It is `SECURITY DEFINER` and scopes rows to `requester_id = auth.uid()` or the guardian permission helper for `player_user_id`. It returns only `id, subject, status, response, created_at`.
- No professional-inbox RPC currently exists.
- The inquiry table has `requester_id`, `player_user_id`, `assigned_profile_id`, `requester_is_minor`, `response`, `created_at`, and `updated_at`; it has no `responded_at`.
- The existing response RPC verifies the assigned verified, delegated profile but does not update `updated_at`.
- The `private` schema is usable by `authenticated`.

## Recommended SQL change

Use a tightly scoped function in the non-exposed `private` schema to read only the assigned professional's inbox. Expose a small public, invoker wrapper for the browser RPC. This avoids granting professionals direct table access to the full inquiry row.

```sql
create or replace function private.get_my_assigned_physiotherapy_inquiries()
returns table (
  id uuid, subject text, question text, status text, response text,
  created_at timestamptz, responded_at timestamptz,
  requester_is_minor boolean
)
language sql stable security definer
set search_path = pg_catalog
as $function$
  select q.id, q.subject, q.question, q.status, q.response,
         q.created_at,
         case when q.response is not null then q.updated_at else null end,
         q.requester_is_minor
  from public.platform_physiotherapy_inquiries q
  join public.platform_physiotherapist_profiles p
    on p.id = q.assigned_profile_id
  where (select auth.uid()) is not null
    and p.user_id = (select auth.uid())
    and p.verification_status = 'verified'
    and p.response_delegated = true
  order by q.created_at desc;
$function$;

revoke all on function private.get_my_assigned_physiotherapy_inquiries() from public, anon;
grant execute on function private.get_my_assigned_physiotherapy_inquiries() to authenticated;

create or replace function public.get_my_assigned_physiotherapy_inquiries()
returns table (
  id uuid, subject text, question text, status text, response text,
  created_at timestamptz, responded_at timestamptz,
  requester_is_minor boolean
)
language sql stable security invoker
set search_path = pg_catalog
as $function$
  select * from private.get_my_assigned_physiotherapy_inquiries();
$function$;

revoke all on function public.get_my_assigned_physiotherapy_inquiries() from public, anon;
grant execute on function public.get_my_assigned_physiotherapy_inquiries() to authenticated;

-- Preserve the existing authorization check and stamp the actual reply time.
create or replace function public.respond_to_physiotherapy_inquiry(
  p_inquiry_id uuid, p_response text
)
returns void
language plpgsql security definer
set search_path = pg_catalog, public
as $function$
begin
  if (select auth.uid()) is null then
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
    and p.user_id = (select auth.uid())
    and p.response_delegated = true
    and p.verification_status = 'verified';

  if not found then
    raise exception 'inquiry_not_assigned_to_delegated_physiotherapist';
  end if;
end;
$function$;

revoke all on function public.respond_to_physiotherapy_inquiry(uuid,text) from public, anon;
grant execute on function public.respond_to_physiotherapy_inquiry(uuid,text) to authenticated;
```

## Required security tests before applying

1. Anonymous calls to both public RPCs are denied.
2. An unrelated signed-in account gets zero inbox rows.
3. A verified, delegated professional sees only inquiries assigned to their profile.
4. A verified but non-delegated professional gets zero rows.
5. An unverified professional gets zero rows.
6. A professional cannot select the inquiry table directly to read other rows; do not add a broad table policy.
7. A professional cannot respond to another profile's inquiry.
8. A successful response changes `updated_at`; `responded_at` is null until a response exists.
9. Player and guardian RPC behavior remains unchanged.
10. Run Supabase security advisors and database tests after migration.

## Current application state

- Player portal uses the existing player-scoped RPC and renders only fields it returns.
- Professional portal calls `public.get_my_assigned_physiotherapy_inquiries()`; until this SQL is reviewed and applied, the UI intentionally shows a safe unavailable message.
- No production database mutation, deployment, or PR merge has occurred.
