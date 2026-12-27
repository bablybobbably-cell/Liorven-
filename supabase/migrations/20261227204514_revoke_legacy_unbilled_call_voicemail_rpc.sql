-- Prevent authenticated clients from creating unpaid call voicemails.
-- The only remaining execution path is the trusted server role.
begin;

revoke all on function public.create_call_voicemail(uuid,text,text,integer)
  from public, anon, authenticated;

grant execute on function public.create_call_voicemail(uuid,text,text,integer)
  to service_role;

commit;
