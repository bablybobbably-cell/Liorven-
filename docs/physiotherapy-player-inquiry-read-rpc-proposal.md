# LIORVEN — secure physiotherapy inquiry read APIs

Status: **proposal only**. Nothing in this file has been applied to the live Supabase project.

## Live-schema findings (read-only inspection, 2026-12-26)

- RLS is enabled on `public.platform_physiotherapy_inquiries`.
- The only policy currently present is `platform_physiotherapy_inquiries_owner_all`, which grants the platform-owner predicate only.
- The table has `created_at` and `updated_at`, but no `responded_at` column.
- `updated_at` defaults to `now()` on insert, but the current `respond_to_physiotherapy_inquiry` function does not update it when a professional replies.
- `private.guardian_has_player_permission(player, guardian, 'view_progress')` checks active guardian links, permission, and adult delegation. Do not replace this with a client-side check.

Direct browser reads of this table are therefore not the correct path for either the player or delegated-professional portal.

## Proposed SQL (review before applying)

```sql
-- Keep the response operation bound to the authenticated delegated professional.
-- Stamp updated_at when the reply is recorded; it is exposed as responded_at below.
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

create or replace function public.get_my_physiotherapy_inquiries()
returns table (
  id uuid,
  player_id uuid,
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
set search_path = pg_catalog, public, private
as $function$
  select q.id, q.player_user_id, q.subject, q.question, q.status, q.response,
         q.created_at,
         case when q.response is not null then q.updated_at else null end,
         q.assigned_profile_id
  from public.platform_physiotherapy_inquiries q
  where auth.uid() is not null
    and exists (
      select 1 from public.player_records pr
      where pr.user_id = q.player_user_id
        and pr.registration_status = 'approved'
        and (
          pr.user_id = auth.uid()
          or private.guardian_has_player_permission(
            pr.user_id, auth.uid(), 'view_progress'
          )
        )
    )
  order by q.created_at desc;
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

revoke all on function public.get_my_physiotherapy_inquiries() from public;
revoke all on function public.get_my_physiotherapy_inquiries() from anon;
grant execute on function public.get_my_physiotherapy_inquiries() to authenticated;

revoke all on function public.get_my_assigned_physiotherapy_inquiries() from public;
revoke all on function public.get_my_assigned_physiotherapy_inquiries() from anon;
grant execute on function public.get_my_assigned_physiotherapy_inquiries() to authenticated;
```

## Verification required before applying

1. Review the existing function ownership and grants. Keep the RPCs owned by a trusted database role.
2. Confirm the guardian helper is safe to call from the player read RPC.
3. Unrelated authenticated user: both read RPCs return zero rows.
4. Player: sees only inquiries for their own approved player record.
5. Guardian with active `view_progress`: sees only inquiries for that authorized player; without it: zero rows.
6. Delegated verified professional: sees only inquiries assigned to their own profile.
7. Non-delegated or unverified professional: zero rows.
8. Anonymous execution is denied.
9. Confirm the response RPC updates `updated_at` and the read RPC returns a response timestamp only after a reply exists.
10. Confirm no new direct-table SELECT policy is added for players or professionals.

Do not apply this proposal to the live project until reviewed and explicitly approved.
