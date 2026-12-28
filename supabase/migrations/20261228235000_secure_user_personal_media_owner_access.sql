-- Allow each signed-in user to access only their own personal media metadata.
-- Storage objects remain protected by the existing private-bucket policies.
create policy user_personal_media_select_own
on public.user_personal_media
for select
to authenticated
using (user_id = (select auth.uid()));

create policy user_personal_media_insert_own
on public.user_personal_media
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and split_part(object_path, '/', 1) = (select auth.uid())::text
);
