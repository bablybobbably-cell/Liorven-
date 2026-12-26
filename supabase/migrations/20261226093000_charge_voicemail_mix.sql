-- Server-verified voicemail billing.
-- The Edge Function parses the uploaded audio; clients cannot submit billable duration directly.
alter table private.mix_ledger
  drop constraint if exists mix_ledger_action_code_check;

alter table private.mix_ledger
  add constraint mix_ledger_action_code_check
  check (action_code = any (array[
    'package_credit',
    'image_view',
    'video_view',
    'image_upload',
    'video_upload',
    'image_download',
    'video_download',
    'audio_call',
    'video_call',
    'voicemail',
    'refund',
    'admin_adjustment'
  ]::text[]));

-- Prevent authenticated clients from bypassing server-side audio-duration verification.
revoke all on function public.create_call_voicemail(uuid,text,text,integer)
  from public, anon, authenticated;

create or replace function public.create_call_voicemail_verified(
  p_caller_user_id uuid,
  p_call_id uuid,
  p_voice_path text,
  p_mime_type text,
  p_duration_seconds integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_call public.call_sessions%rowtype;
  v_voicemail_id uuid;
  v_balance bigint;
  v_cost bigint;
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    raise exception 'service_role_required';
  end if;

  if p_caller_user_id is null then
    raise exception 'caller_required';
  end if;

  if p_mime_type is null
     or p_mime_type not in ('audio/webm','audio/mp4','audio/ogg','audio/mpeg') then
    raise exception 'unsupported_voicemail_format';
  end if;

  if p_duration_seconds is null or p_duration_seconds not between 1 and 180 then
    raise exception 'voicemail_duration_must_be_1_to_180_seconds';
  end if;

  if p_voice_path is null
     or p_voice_path not like p_caller_user_id::text || '/' || p_call_id::text || '/%' then
    raise exception 'invalid_voicemail_storage_path';
  end if;

  select *
    into v_call
  from public.call_sessions
  where id = p_call_id
  for update;

  if not found
     or v_call.caller_user_id <> p_caller_user_id
     or v_call.status <> 'missed' then
    raise exception 'only_caller_may_leave_voicemail_after_missed_call';
  end if;

  if exists (
    select 1 from public.call_voicemails
    where call_id = p_call_id
  ) then
    raise exception 'voicemail_already_sent';
  end if;

  -- Bill every started minute: 1-60s = 25 MIX, 61-120s = 50 MIX.
  v_cost := ((p_duration_seconds + 59) / 60)::bigint * 25;

  select w.balance_mix
    into v_balance
  from private.mix_wallets w
  where w.user_id = p_caller_user_id
  for update;

  if not found or v_balance < v_cost then
    raise exception 'mix_insufficient_balance';
  end if;

  update private.mix_wallets
  set balance_mix = balance_mix - v_cost,
      updated_at = now()
  where user_id = p_caller_user_id
  returning balance_mix into v_balance;

  insert into private.mix_ledger (
    user_id, delta_mix, balance_after_mix, action_code, idempotency_key,
    reference_type, reference_id, metadata
  )
  values (
    p_caller_user_id, -v_cost, v_balance, 'voicemail',
    'voicemail:' || p_call_id::text,
    'call_voicemail', p_call_id::text,
    pg_catalog.jsonb_build_object(
      'duration_seconds', p_duration_seconds,
      'billed_minutes', (p_duration_seconds + 59) / 60,
      'rate_mix_per_minute', 25,
      'recipient_user_id', v_call.callee_user_id,
      'duration_verified_server_side', true
    )
  );

  insert into public.call_voicemails (
    call_id, caller_user_id, recipient_user_id, voice_path, mime_type, duration_seconds
  )
  values (
    p_call_id, p_caller_user_id, v_call.callee_user_id, p_voice_path, p_mime_type, p_duration_seconds
  )
  returning id into v_voicemail_id;

  return v_voicemail_id;
end;
$function$;

revoke all on function public.create_call_voicemail_verified(uuid,uuid,text,text,integer)
  from public, anon, authenticated;
grant execute on function public.create_call_voicemail_verified(uuid,uuid,text,text,integer)
  to service_role;

comment on function public.create_call_voicemail_verified(uuid,uuid,text,text,integer)
  is 'Service-role-only atomic voicemail insert and MIX deduction; duration must be parsed by the authenticated Edge Function.';

create or replace function public.get_my_mix_balance()
returns bigint
language sql
stable
security definer
set search_path = ''
as $function$
  select coalesce(
    (select w.balance_mix
     from private.mix_wallets as w
     where w.user_id = auth.uid()),
    0::bigint
  );
$function$;

revoke all on function public.get_my_mix_balance() from public, anon;
grant execute on function public.get_my_mix_balance() to authenticated;
comment on function public.get_my_mix_balance()
  is 'Returns only the authenticated user MIX wallet balance for the package usage indicator.';
