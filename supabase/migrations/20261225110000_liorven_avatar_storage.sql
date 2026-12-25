insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('liorven-avatars','liorven-avatars',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=5242880,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists liorven_avatars_read_own on storage.objects;
create policy liorven_avatars_read_own on storage.objects for select to authenticated
using (bucket_id='liorven-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists liorven_avatars_insert_own on storage.objects;
create policy liorven_avatars_insert_own on storage.objects for insert to authenticated
with check (bucket_id='liorven-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists liorven_avatars_update_own on storage.objects;
create policy liorven_avatars_update_own on storage.objects for update to authenticated
using (bucket_id='liorven-avatars' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='liorven-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists liorven_avatars_delete_own on storage.objects;
create policy liorven_avatars_delete_own on storage.objects for delete to authenticated
using (bucket_id='liorven-avatars' and (storage.foldername(name))[1]=auth.uid()::text);
