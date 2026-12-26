# LIORVEN — secure player access to private physiotherapy inquiries

Status: proposal only. This SQL has **not** been applied to Supabase.

## Why this is needed

The live schema inspection on 2026-12-26 found RLS enabled on
`public.platform_physiotherapy_inquiries`, with only the platform-owner
policy `platform_physiotherapy_inquiries_owner_all`. The player portal must
not query this table directly. Client-side filtering is not an authorization
boundary.

The table currently has `created_at` and `updated_at`, but no
`responded_at` column. The existing response RPC updates `response` and
`status`; therefore this read RPC exposes `updated_at` as
`responded_at` only when a response exists.

## Proposed migration SQL

```sql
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
  select
    q.id,
    q.player_user_id,
    q.subject,
    q.question,
    q.status,
    q.response,
    q.created_at,
    case when q.response is not null then q.updated_at else null end,
    q.assigned_profile_id
  from public.platform_physiotherapy_inquiries q
  where auth.uid() is not null
    and exists (
      select 1
      from public.player_records pr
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

revoke all on function public.get_my_physiotherapy_inquiries() from public;
revoke all on function public.get_my_physiotherapy_inquiries() from anon;
grant execute on function public.get_my_physiotherapy_inquiries() to authenticated;
```

## Verification required before applying

1. Confirm the guardian permission helper is safe to call from this definer function and returns false for unauthorized/adult-player access.
2. Test as an unrelated authenticated user: zero rows.
3. Test as the player: only that player's inquiries.
4. Test as a guardian with `view_progress`: only inquiries for the authorized minor.
5. Test as a guardian without that permission: zero rows.
6. Test anonymous execution: denied.
7. Confirm no inquiry fields are exposed through a separate direct-table policy.

Do not apply this proposal to the live project until reviewed and explicitly approved.
