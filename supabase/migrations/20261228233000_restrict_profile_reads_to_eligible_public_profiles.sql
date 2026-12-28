revoke all on function private.is_social_profile_public(uuid) from public, anon, authenticated;
grant execute on function private.is_social_profile_public(uuid) to authenticated;

drop policy if exists profiles_select_owner_or_public on public.profiles;
create policy profiles_select_owner_or_public
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or private.is_social_profile_public(id)
);
