-- Prevent an authenticated user from attributing ad activity to another account.
-- Keep NULL attribution available for events intentionally recorded without a user link.
drop policy if exists ad_events_authenticated_insert on public.platform_ad_events;

create policy ad_events_authenticated_insert
on public.platform_ad_events
for insert
to authenticated
with check (
  user_id is null
  or user_id = (select auth.uid())
);
