-- Verify photographer delivery files against actual private Storage objects before marking a request delivered.
create or replace function public.attach_photographer_delivery_files(p_request_id uuid, p_files jsonb)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_existing jsonb;
begin
  if v_uid is null then
    raise exception 'authentication_required';
  end if;

  if p_files is null
     or jsonb_typeof(p_files) <> 'array'
     or jsonb_array_length(p_files) = 0 then
    raise exception 'delivery_files_required';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_files) f
    where coalesce(f->>'path', '') not like 'photographers/' || p_request_id::text || '/%'
       or coalesce(f->>'content_type', '') not in ('video/mp4', 'video/webm', 'video/quicktime')
       or coalesce((f->>'size')::bigint, 0) <= 0
       or coalesce((f->>'size')::bigint, 0) > 524288000
  ) then
    raise exception 'invalid_delivery_file_metadata';
  end if;

  -- A submitted path must be a real object in the private media bucket,
  -- owned by the authenticated photographer, with matching stored metadata.
  if exists (
    select 1
    from jsonb_array_elements(p_files) f
    left join storage.objects o
      on o.bucket_id = 'liorven-media'
     and o.name = f->>'path'
     and coalesce(o.owner_id, o.owner::text) = v_uid::text
     and o.metadata->>'mimetype' = f->>'content_type'
     and (o.metadata->>'size')::bigint = (f->>'size')::bigint
    where o.id is null
  ) then
    raise exception 'delivery_file_object_missing_or_mismatched';
  end if;

  -- Do not attach duplicate paths in one submission or append a path twice.
  if exists (
    select 1
    from jsonb_array_elements(p_files) f
    group by f->>'path'
    having count(*) > 1
  ) then
    raise exception 'duplicate_delivery_file_path';
  end if;

  select r.delivery_files
    into v_existing
  from public.platform_photo_requests r
  left join public.platform_photographers p
    on p.id = r.assigned_photographer_id
  where r.id = p_request_id
    and (
      private.is_platform_owner()
      or (
        p.user_id = v_uid
        and p.status = 'approved'
        and r.photographer_response = 'accepted'
        and r.status in ('confirmed', 'filming')
      )
    )
  for update of r;

  if v_existing is null then
    raise exception 'request_not_assigned_or_not_confirmed';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(coalesce(v_existing, '[]'::jsonb)) old_file
    join jsonb_array_elements(p_files) new_file
      on old_file->>'path' = new_file->>'path'
  ) then
    raise exception 'delivery_file_already_attached';
  end if;

  update public.platform_photo_requests
  set delivery_files = coalesce(v_existing, '[]'::jsonb) || p_files,
      delivery_status = 'uploaded',
      status = 'delivered',
      delivered_at = now(),
      updated_at = now()
  where id = p_request_id;
end;
$function$;

revoke all on function public.attach_photographer_delivery_files(uuid, jsonb) from public, anon;
grant execute on function public.attach_photographer_delivery_files(uuid, jsonb) to authenticated;
