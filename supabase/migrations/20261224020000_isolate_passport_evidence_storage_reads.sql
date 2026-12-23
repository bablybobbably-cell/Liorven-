-- Keep legacy registration-document access intact while isolating LIORVEN Verified passport evidence.
-- The existing owner/admin policy is permissive; without this exclusion it would OR-bypass
-- the narrower passport reviewer policy and expose every passport evidence object to admins.
-- This migration is authored on the feature branch only; it is not applied to production.

begin;

drop policy if exists liorven_player_docs_read_owner_or_admin on storage.objects;

create policy liorven_player_docs_read_owner_or_admin
on storage.objects
for select
to authenticated
using (
  bucket_id = 'liorven-player-verification'
  and (storage.foldername(name))[2] is distinct from 'passport'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1
      from public.account_roles ar
      where ar.user_id = auth.uid()
        and ar.role_code = any (array['owner','admin']::text[])
    )
  )
);

comment on policy liorven_player_docs_read_owner_or_admin on storage.objects is
  'Preserves owner/admin and uploader access to legacy registration documents, but excludes passport evidence paths; passport evidence is governed by liorven_passport_docs_read_authorized_reviewer.';

commit;
