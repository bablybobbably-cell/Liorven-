begin;
create table if not exists public.social_comments (
 id uuid primary key default gen_random_uuid(),
 profile_user_id uuid not null references auth.users(id) on delete cascade,
 author_user_id uuid not null references auth.users(id) on delete cascade,
 body text not null,
 status text not null default 'visible' check(status in ('visible','removed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint social_comments_body_length check(char_length(btrim(body)) between 1 and 1000),
 constraint social_comments_not_self check(profile_user_id<>author_user_id)
);
create index if not exists social_comments_profile_created_idx on public.social_comments(profile_user_id,created_at desc) where status='visible';
create index if not exists social_comments_author_created_idx on public.social_comments(author_user_id,created_at desc);

create table if not exists public.social_comment_reports (
 id uuid primary key default gen_random_uuid(),
 comment_id uuid not null references public.social_comments(id) on delete cascade,
 reporter_user_id uuid not null references auth.users(id) on delete cascade,
 report_reason text not null,
 status text not null default 'pending' check(status in ('pending','violation','dismissed')),
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 review_reason text,
 created_at timestamptz not null default now(),
 constraint social_comment_report_reason_length check(char_length(btrim(report_reason)) between 5 and 500),
 constraint social_comment_report_review_consistency check(
  (status='pending' and reviewed_by is null and reviewed_at is null)
  or (status<>'pending' and reviewed_by is not null and reviewed_at is not null)
 ),
 constraint social_comment_report_once unique(comment_id,reporter_user_id)
);
create index if not exists social_comment_reports_queue_idx on public.social_comment_reports(created_at) where status='pending';

create table if not exists public.social_account_sanctions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 strike_number integer not null check(strike_number between 1 and 4),
 source_report_id uuid not null unique references public.social_comment_reports(id) on delete restrict,
 reason text not null,
 starts_at timestamptz not null default now(),
 ends_at timestamptz,
 status text not null default 'active' check(status in ('active','revoked')),
 revoked_by uuid references auth.users(id) on delete set null,
 revoked_at timestamptz,
 revoke_reason text,
 created_at timestamptz not null default now(),
 constraint social_account_sanction_duration check(
  (strike_number in (1,2,3) and ends_at is not null and ends_at>starts_at)
  or (strike_number=4 and ends_at is null)
 ),
 constraint social_account_sanction_revoke_consistency check(
  (status='active' and revoked_by is null and revoked_at is null)
  or (status='revoked' and revoked_by is not null and revoked_at is not null)
 )
);
create index if not exists social_account_sanctions_user_idx on public.social_account_sanctions(user_id,starts_at desc);

alter table public.social_comments enable row level security;
alter table public.social_comment_reports enable row level security;
alter table public.social_account_sanctions enable row level security;
revoke all on table public.social_comments,public.social_comment_reports,public.social_account_sanctions from public,anon,authenticated;

create or replace function public.add_social_comment(p_profile_user_id uuid,p_body text)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare v_uid uuid:=auth.uid(); v_comment_id uuid;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 if p_profile_user_id is null or p_profile_user_id=v_uid then raise exception 'Invalid profile'; end if;
 if p_body is null or char_length(btrim(p_body)) not between 1 and 1000 then raise exception 'Comment must contain 1 to 1000 characters'; end if;
 if not private.is_social_profile_public(p_profile_user_id) then raise exception 'Profile is not available for public comments'; end if;
 if exists(select 1 from public.social_account_sanctions s where s.user_id=v_uid and s.status='active' and (s.ends_at is null or s.ends_at>now())) then
  raise exception 'Social commenting is temporarily suspended';
 end if;
 insert into public.social_comments(profile_user_id,author_user_id,body) values(p_profile_user_id,v_uid,btrim(p_body)) returning id into v_comment_id;
 return v_comment_id;
end;
$function$;

create or replace function public.get_public_profile_comments(p_profile_user_id uuid)
returns table(comment_id uuid,author_user_id uuid,author_name text,comment_body text,created_at timestamptz)
language sql stable security definer set search_path=''
as $function$
 select c.id,c.author_user_id,coalesce(nullif(btrim(p.display_name),''),'حساب LIORVEN'),c.body,c.created_at
 from public.social_comments c join public.profiles p on p.id=c.author_user_id
 where auth.uid() is not null and c.profile_user_id=p_profile_user_id and c.status='visible'
  and private.is_social_profile_public(p_profile_user_id)
 order by c.created_at desc limit 100;
$function$;

create or replace function public.report_social_comment(p_comment_id uuid,p_reason text)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare v_uid uuid:=auth.uid(); v_report_id uuid; v_author uuid; v_profile uuid;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 if p_reason is null or char_length(btrim(p_reason)) not between 5 and 500 then raise exception 'Report reason must contain 5 to 500 characters'; end if;
 select c.author_user_id,c.profile_user_id into v_author,v_profile from public.social_comments c where c.id=p_comment_id and c.status='visible';
 if v_author is null then raise exception 'Comment not found'; end if;
 if v_author=v_uid then raise exception 'You cannot report your own comment'; end if;
 if not private.is_social_profile_public(v_profile) then raise exception 'Comment is not available for public reporting'; end if;
 insert into public.social_comment_reports(comment_id,reporter_user_id,report_reason) values(p_comment_id,v_uid,btrim(p_reason)) returning id into v_report_id;
 return v_report_id;
exception when unique_violation then raise exception 'You have already reported this comment';
end;
$function$;

create or replace function public.get_pending_social_comment_reports()
returns table(report_id uuid,comment_id uuid,author_user_id uuid,author_name text,comment_body text,report_reason text,reported_at timestamptz,prior_strikes integer)
language plpgsql stable security definer set search_path=''
as $function$
begin
 if auth.uid() is null or not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
 return query
 select r.id,c.id,c.author_user_id,coalesce(nullif(btrim(ap.display_name),''),'حساب لاعب/مدرب'),
  c.body,r.report_reason,r.created_at,
  (select count(*)::integer from public.social_account_sanctions s where s.user_id=c.author_user_id)
 from public.social_comment_reports r join public.social_comments c on c.id=r.comment_id
 left join public.profiles ap on ap.id=c.author_user_id
 where r.status='pending' order by r.created_at asc;
end;
$function$;

create or replace function public.review_social_comment_report(p_report_id uuid,p_decision text,p_reason text)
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

create or replace function public.get_permanently_suspended_social_accounts()
returns table(user_id uuid,display_name text,strike_count integer,last_reason text)
language plpgsql stable security definer set search_path=''
as $function$
begin
 if auth.uid() is null or not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
 return query
 select s.user_id,coalesce(nullif(btrim(p.display_name),''),'حساب موقوف'),
  (select count(*)::integer from public.social_account_sanctions x where x.user_id=s.user_id),
  (select latest.reason from public.social_account_sanctions latest where latest.user_id=s.user_id order by latest.created_at desc limit 1)
 from public.social_account_sanctions s left join public.profiles p on p.id=s.user_id
 where s.status='active' and s.ends_at is null group by s.user_id,p.display_name order by max(s.created_at) desc;
end;
$function$;

create or replace function public.reinstate_social_account(p_user_id uuid,p_reason text)
returns void language plpgsql security definer set search_path=''
as $function$
declare v_uid uuid:=auth.uid();
begin
 if v_uid is null or not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
 if p_user_id is null or p_reason is null or char_length(btrim(p_reason)) not between 5 and 500 then raise exception 'A reinstatement reason of 5 to 500 characters is required'; end if;
 update public.social_account_sanctions set status='revoked',revoked_by=v_uid,revoked_at=now(),revoke_reason=btrim(p_reason)
 where user_id=p_user_id and status='active' and ends_at is null;
 if not found then raise exception 'No active permanent suspension found'; end if;
 perform private.write_audit_event(p_user_id,'social_account_sanction',p_user_id::text,'permanent_social_suspension_revoked',pg_catalog.jsonb_build_object('reason',btrim(p_reason)));
end;
$function$;

revoke all on function public.add_social_comment(uuid,text) from public,anon;
revoke all on function public.get_public_profile_comments(uuid) from public,anon;
revoke all on function public.report_social_comment(uuid,text) from public,anon;
revoke all on function public.get_pending_social_comment_reports() from public,anon;
revoke all on function public.review_social_comment_report(uuid,text,text) from public,anon;
revoke all on function public.get_permanently_suspended_social_accounts() from public,anon;
revoke all on function public.reinstate_social_account(uuid,text) from public,anon;
grant execute on function public.add_social_comment(uuid,text) to authenticated;
grant execute on function public.get_public_profile_comments(uuid) to authenticated;
grant execute on function public.report_social_comment(uuid,text) to authenticated;
grant execute on function public.get_pending_social_comment_reports() to authenticated;
grant execute on function public.review_social_comment_report(uuid,text,text) to authenticated;
grant execute on function public.get_permanently_suspended_social_accounts() to authenticated;
grant execute on function public.reinstate_social_account(uuid,text) to authenticated;
comment on table public.social_comments is 'Profile comments; writes and reads are mediated by scoped RPCs.';
comment on table public.social_comment_reports is 'User-submitted comment reports with owner-only review.';
comment on table public.social_account_sanctions is 'Escalating comment-interaction sanctions for player and coach accounts; permanent sanctions require owner reinstatement.';
commit;