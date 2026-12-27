-- Allow only the authenticated voicemail recipient to mark a voicemail as read.
create or replace function public.mark_call_voicemail_read(p_voicemail_id uuid)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_updated integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  update public.call_voicemails
     set read_at = coalesce(read_at, now())
   where id = p_voicemail_id
     and recipient_user_id = v_uid;

  get diagnostics v_updated = row_count;
  if v_updated = 0 then
    raise exception 'Voicemail not found or recipient access required';
  end if;

  return true;
end;
$function$;

revoke all on function public.mark_call_voicemail_read(uuid) from public, anon;
grant execute on function public.mark_call_voicemail_read(uuid) to authenticated;
-- Remove the unused row-level UPDATE policy; clients remain read-only on this table.
drop policy if exists call_voicemails_update_recipient on public.call_voicemails;
