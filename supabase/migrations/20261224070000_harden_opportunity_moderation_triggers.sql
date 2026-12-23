-- Harden the opportunity gate against transaction-local flag leakage and correct regex literals.
begin;

create or replace function private.screen_club_opportunity_text(
  p_title text, p_description text, p_position text, p_criteria jsonb
) returns jsonb
language plpgsql
immutable
set search_path to 'pg_catalog'
as $function$
declare
  v_text text := concat_ws(' ',p_title,p_description,p_position,coalesce(p_criteria,'{}'::jsonb)::text);
  v_flags jsonb := '[]'::jsonb;
begin
  if v_text ~* '[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}' then
    v_flags := v_flags || jsonb_build_array('email_contact');
  end if;
  if v_text ~* '(https?://|www[.])' then
    v_flags := v_flags || jsonb_build_array('external_link');
  end if;
  if v_text ~* '(واتساب|whats[[:space:]]?app|رقم الهاتف|رقم التليفون|اتصل بنا|تواصل معي|contact me|phone number)' then
    v_flags := v_flags || jsonb_build_array('direct_contact_request');
  end if;
  if v_text ~* '(رسوم الاختبار|رسوم التسجيل|مقابل مادي|ادفع|الدفع|اشتراك مالي|trial fee|registration fee|payment required)' then
    v_flags := v_flags || jsonb_build_array('fee_or_payment_language');
  end if;
  return v_flags;
end;
$function$;
revoke all on function private.screen_club_opportunity_text(text,text,text,jsonb) from public,anon,authenticated;

create or replace function private.gate_club_opportunity_publication()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  -- Reset on every row so a previous row/statement cannot leak a pending flag.
  perform set_config('liorven.opportunity_moderation_pending','no',true);
  if new.status='published'
     and coalesce(current_setting('liorven.opportunity_moderation_bypass',true),'') <> 'approved' then
    new.status := 'draft';
    new.published_at := null;
    perform set_config('liorven.opportunity_moderation_pending','yes',true);
  end if;
  return new;
end;
$function$;

create or replace function private.queue_club_opportunity_moderation()
returns trigger
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_flags jsonb;
begin
  if coalesce(current_setting('liorven.opportunity_moderation_pending',true),'') = 'yes' then
    v_flags := private.screen_club_opportunity_text(new.title,new.description,new.playing_position,new.criteria);
    insert into private.club_opportunity_moderation(
      opportunity_id,review_status,moderation_reason,reviewed_by,reviewed_at,
      appeal_reason,appealed_by,appealed_at,updated_at,
      screening_status,screening_flags,screened_at
    ) values (
      new.id,'pending',null,null,null,null,null,null,now(),
      case when jsonb_array_length(v_flags)>0 then 'review_required' else 'clear' end,
      v_flags,now()
    )
    on conflict (opportunity_id) do update
      set review_status='pending',moderation_reason=null,reviewed_by=null,reviewed_at=null,
          appeal_reason=null,appealed_by=null,appealed_at=null,updated_at=now(),
          screening_status=excluded.screening_status,
          screening_flags=excluded.screening_flags,screened_at=excluded.screened_at;
    perform set_config('liorven.opportunity_moderation_pending','no',true);
  end if;
  return new;
end;
$function$;

commit;
