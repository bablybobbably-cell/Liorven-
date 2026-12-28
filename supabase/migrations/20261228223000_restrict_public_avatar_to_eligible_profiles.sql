begin;

create or replace function private.can_read_liorven_avatar(p_profile_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select auth.uid() is not null
    and (
      p_profile_user_id = auth.uid()
      or private.is_social_profile_public(p_profile_user_id)
      or private.guardian_has_player_permission(
        p_profile_user_id,
        auth.uid(),
        'view_progress'
      )
    );
$function$;

revoke all on function private.can_read_liorven_avatar(uuid) from public, anon;
grant execute on function private.can_read_liorven_avatar(uuid) to authenticated;

drop policy if exists liorven_avatars_read_authorized on storage.objects;
create policy liorven_avatars_read_authorized
on storage.objects
for select
to authenticated
using (
  bucket_id = 'liorven-avatars'
  and private.can_read_liorven_avatar((storage.foldername(name))[1]::uuid)
);

comment on function private.can_read_liorven_avatar(uuid) is
  'Allows avatar reads only to the account owner, eligible public profiles, or a guardian with active view-progress permission.';

commit;
