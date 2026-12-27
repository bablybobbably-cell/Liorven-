begin;

create or replace function public.get_conversation_messages(
  p_conversation_id uuid,
  p_before_sent_at timestamptz default null,
  p_before_message_id uuid default null,
  p_limit integer default 50
)
returns table(
  message_id uuid,
  sender_user_id uuid,
  message_body text,
  message_sent_at timestamptz,
  my_delivered_at timestamptz,
  my_read_at timestamptz
)
language plpgsql
stable
set search_path = ''
as $function$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_conversation_id is null then
    raise exception 'Conversation ID is required' using errcode = '22004';
  end if;

  if not coalesce(private.is_active_conversation_member(p_conversation_id), false) then
    raise exception 'Conversation access denied' using errcode = '42501';
  end if;

  if (p_before_sent_at is null) <> (p_before_message_id is null) then
    raise exception 'Both pagination cursor values must be supplied together' using errcode = '22023';
  end if;

  return query
  select
    m.id,
    m.sender_user_id,
    m.body,
    m.sent_at,
    r.delivered_at,
    r.read_at
  from public.messages m
  left join public.message_receipts r
    on r.message_id = m.id
   and r.recipient_user_id = (select auth.uid())
  where m.conversation_id = p_conversation_id
    and (
      p_before_sent_at is null
      or (m.sent_at, m.id) < (p_before_sent_at, p_before_message_id)
    )
  order by m.sent_at desc, m.id desc
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
end;
$function$;

create or replace function public.mark_conversation_messages_read(p_conversation_id uuid)
returns integer
language plpgsql
set search_path = ''
as $function$
declare
  v_updated integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_conversation_id is null then
    raise exception 'Conversation ID is required' using errcode = '22004';
  end if;

  if not coalesce(private.is_active_conversation_member(p_conversation_id), false) then
    raise exception 'Conversation access denied' using errcode = '42501';
  end if;

  update public.message_receipts mr
  set delivered_at = coalesce(mr.delivered_at, now()),
      read_at = now()
  from public.messages m
  where mr.message_id = m.id
    and m.conversation_id = p_conversation_id
    and mr.recipient_user_id = (select auth.uid())
    and mr.read_at is null;

  get diagnostics v_updated = row_count;
  return v_updated;
end;
$function$;

revoke all on function public.get_message_inbox() from public, anon;
revoke all on function public.get_conversation_messages(uuid,timestamptz,uuid,integer) from public, anon;
revoke all on function public.mark_conversation_messages_read(uuid) from public, anon;

grant execute on function public.get_message_inbox() to authenticated;
grant execute on function public.get_conversation_messages(uuid,timestamptz,uuid,integer) to authenticated;
grant execute on function public.mark_conversation_messages_read(uuid) to authenticated;

commit;