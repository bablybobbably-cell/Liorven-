# LIORVEN — secure physiotherapy inquiry access

Status: **reviewed implementation proposal only**. The live database was inspected read-only; no schema changes have been applied.

## Verified live schema and access model

- RLS is enabled on `public.platform_physiotherapy_inquiries` and `public.platform_physiotherapist_profiles`.
- Each table currently has only its owner-only `FOR ALL` policy, using `private.is_platform_owner()`.
- Authenticated has table-level SELECT grants on both tables. Do **not** add a broad SELECT policy for professionals; that would expose inquiry rows and columns beyond the assigned inbox.
- The player-facing RPC already exists: `public.get_my_physiotherapy_inquiries()`. It is `SECURITY DEFINER`, and returns only `id, subject, status, response, created_at`, scoped to the requester or a guardian with `view_progress` permission.
- No professional-inbox RPC exists yet.
- The inquiry table has `requester_id`, `player_user_id`, `assigned_profile_id`, `requester_is_minor`, `guardian_consent_confirmed`, `response`, `created_at`, and `updated_at`; it has no `responded_at`.
- The verified response function signature is `public.respond_to_physiotherapy_inquiry(p_inquiry_id uuid, p_response text)`. Its current checks require a response of at least 10 characters and an inquiry assigned to the caller's verified, delegated profile. It currently sets `response` and `status='answered'`, but does not update `updated_at`.
- `authenticated` already has `USAGE` on the `private` schema; `anon` does not. Keep this boundary unchanged.

## Recommended SQL change — apply only after explicit approval

Use a narrowly scoped `SECURITY DEFINER` reader in the non-exposed `private` schema, with a public `SECURITY INVOKER` wrapper for the browser RPC. The private reader checks the caller's identity and profile delegation itself. It returns only fields needed by the assigned professional.

```sql
create or replace function private.get_my_assigned_physiotherapy_inquiries()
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
set search_path = pg_catalog
as $function$
  select
    q.id,
    q.subject,
    q.question,
    q.status,
    q.response,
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

revoke all on function private.get_my_assigned_physiotherapy_inquiries()
  from public, anon;
grant execute on function private.get_my_assigned_physiotherapy_inquiries()
  to authenticated;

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
security invoker
set search_path = pg_catalog
as $function$
  select * from private.get_my_assigned_physiotherapy_inquiries();
$function$;

revoke all on function public.get_my_assigned_physiotherapy_inquiries()
  from public, anon;
grant execute on function public.get_my_assigned_physiotherapy_inquiries()
  to authenticated;
```

### Existing response RPC — preserve its authorization logic

The live function body was inspected. If adding the response timestamp, replace only the update assignment below in the existing function body; preserve its current signature, response-length check, profile ownership check, delegation check, verification check, and failure exception. Do not replace it with a newly simplified function.

```sql
-- Within the existing UPDATE statement:
set response = trim(p_response),
    status = 'answered',
    updated_at = now()
```

The current function already has EXECUTE for `authenticated` and no EXECUTE grant for `anon` or `PUBLIC`; preserve those grants.

## Required verification before activation

1. Anonymous calls to both public RPCs are denied.
2. An unrelated signed-in account receives zero inbox rows.
3. A verified, delegated professional sees only inquiries assigned to their own profile.
4. A verified but non-delegated professional receives zero rows.
5. An unverified professional receives zero rows.
6. A professional cannot SELECT inquiry rows directly; do not add a table SELECT policy.
7. A professional cannot respond to another profile's inquiry.
8. A successful response changes `updated_at`; `responded_at` remains null until a response exists.
9. Player and guardian RPC behavior remains unchanged.
10. Re-run Supabase security advisors and verify function/schema grants after applying.

## Current application state

- Player portal uses the existing player-scoped RPC and renders only the fields it returns.
- Professional portal calls `public.get_my_assigned_physiotherapy_inquiries()`; until the SQL above is reviewed, applied, and tested, the UI intentionally shows a safe unavailable message.
- No production database mutation, deployment, or PR merge has occurred.
