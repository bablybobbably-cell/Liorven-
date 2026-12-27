create or replace function public.review_social_comment_report(
 p_report_id uuid,p_decision text,p_reason text
)
returns table(strike_count integer,permanently_suspended boolean)
language plpgsql security definer set search_path=''
as $function$
declare
 v_uid uuid:=auth.uid(); v_report public.social_comment_reports%rowtype;
 v_comment public.social_comments%rowtype; v_strikes integer; v_role text; v_ends_at timestamptz;
begin
 if v_uid is null or not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
 if p_decision not in ('violation','dismiss') then raise exception 'Invalid decision'; end if;
 if p_reason is null or char_length(btrim(p_reason)) not between 5 and 500 then raise exception 'A review reason of 5 to 500 characters is required'; end if;
 select * into v_report from public.social_comment_reports where id=p_report_id for update;
 if not found or v_report.status<>'pending' then raise exception 'Report is no longer pending'; end if;
 select * into v_comment from public.social_comments where id=v_report.comment_id for update;
 if not found then raise exception 'Comment not found'; end if;
 if v_comment.status<>'visible' then
  update public.social_comment_reports set status='dismissed',reviewed_by=v_uid,reviewed_at=now(),
   review_reason='أُغلق البلاغ لأن التعليق لم يعد منشورًا وقت المراجعة.' where id=p_report_id;
  perform private.write_audit_event(v_comment.author_user_id,'social_comment_report',p_report_id::text,
   'report_closed_comment_unavailable',pg_catalog.jsonb_build_object('reviewer_reason',btrim(p_reason)));
  return query select (select count(*)::integer from public.social_account_sanctions s where s.user_id=v_comment.author_user_id),
   exists(select 1 from public.social_account_sanctions s where s.user_id=v_comment.author_user_id and s.status='active' and s.ends_at is null);
  return;
 end if;
 update public.social_comment_reports set status=p_decision,reviewed_by=v_uid,reviewed_at=now(),review_reason=btrim(p_reason) where id=p_report_id;
 if p_decision='dismiss' then
  perform private.write_audit_event(v_comment.author_user_id,'social_comment_report',p_report_id::text,'report_dismissed',pg_catalog.jsonb_build_object('reason',btrim(p_reason)));
  return query select (select count(*)::integer from public.social_account_sanctions s where s.user_id=v_comment.author_user_id),
   exists(select 1 from public.social_account_sanctions s where s.user_id=v_comment.author_user_id and s.status='active' and s.ends_at is null);
  return;
 end if;
 update public.social_comments set status='removed',updated_at=now() where id=v_comment.id;
 select ar.role_code into v_role from public.account_roles ar where ar.user_id=v_comment.author_user_id
 order by case when ar.role_code='player' then 0 when ar.role_code='coach' then 1 else 2 end,ar.assigned_at desc limit 1;
 select count(*)::integer+1 into v_strikes from public.social_account_sanctions s where s.user_id=v_comment.author_user_id;
 if v_role in ('player','coach') then
  v_ends_at:=case v_strikes when 1 then now()+interval '1 day' when 2 then now()+interval '7 days' when 3 then now()+interval '30 days' else null end;
  insert into public.social_account_sanctions(user_id,strike_number,source_report_id,reason,ends_at)
  values(v_comment.author_user_id,least(v_strikes,4),p_report_id,btrim(p_reason),v_ends_at);
 end if;
 perform private.write_audit_event(v_comment.author_user_id,'social_comment_report',p_report_id::text,'violation_confirmed',
  pg_catalog.jsonb_build_object('reason',btrim(p_reason),'strike_count',case when v_role in ('player','coach') then least(v_strikes,4) else v_strikes end,'account_role',v_role,'sanction_until',v_ends_at));
 return query select (select count(*)::integer from public.social_account_sanctions s where s.user_id=v_comment.author_user_id),
  exists(select 1 from public.social_account_sanctions s where s.user_id=v_comment.author_user_id and s.status='active' and s.ends_at is null);
end;
$function$;
revoke all on function public.review_social_comment_report(uuid,text,text) from public,anon;
grant execute on function public.review_social_comment_report(uuid,text,text) to authenticated;