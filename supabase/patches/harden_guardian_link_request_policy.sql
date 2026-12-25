-- REVIEW-ONLY DATABASE PATCH
-- Hardens the guardian request INSERT policy against pre-granted permissions.
-- Not executed. Include in a reviewed timestamped migration before exposing
-- direct INSERT access to authenticated clients.
--
-- A new request must start pending, with every guardian permission disabled,
-- no adult delegation timestamps, and no review metadata. The player must
-- explicitly approve the request before any relationship becomes active.

begin;

drop policy if exists guardian_links_request_self on public.guardian_links;

create policy guardian_links_request_self
on public.guardian_links
for insert
to authenticated
with check (
  guardian_user_id = (select auth.uid())
  and player_user_id <> guardian_user_id
  and status = 'pending'
  and can_assist_registration = false
  and can_view_progress = false
  and can_receive_notifications = false
  and can_make_calls = false
  and can_public_profile = false
  and adult_delegation_granted_at is null
  and adult_delegation_revoked_at is null
  and reviewed_at is null
  and reviewed_by is null
);

commit;
