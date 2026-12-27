begin;
alter table public.social_comments drop constraint if exists social_comments_status_check;
alter table public.social_comments add constraint social_comments_status_check check(status in ('pending','visible','removed'));
drop index if exists public.social_comments_profile_created_idx;
create index if not exists social_comments_profile_visible_idx on public.social_comments(profile_user_id,created_at desc) where status='visible';

create or replace function public.add_social_comment(p_profile_user_id uuid,p_body text)
returns uuid language plpgsql security definer set search_path=''
as $function$
declare v_uid uuid:=auth.uid(); v_comment_id uuid;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 if p_profile_user_id is null or p_profile_user_id=v_uid then raise exception 'Invalid profile'; end if;
 if p_body is null or char_length(btrim(p_body)) not between 1 and 1000 then raise exception 'Comment must contain 1 to 1000 characters'; end if;
 if not private.is_social_profile_public(p_profile_user_id) then raise exception 'Profile is not available for public comments'; end if;
 if exists(select 1 from public.social_account_sanctions s where s.user_id=v_uid and s.status='active' and (s.ends_at is null or s.ends_at>now())) then raise exception 'Social commenting is temporarily suspended'; end if;
 insert into public.social_comments(profile_user_id,author_user_id,body,status) values(p_profile_user_id,v_uid,btrim(p_body),'pending') returning id into v_comment_id;
 return v_comment_id;
end;
$function$;

create or replace function public.get_pending_social_comments()
returns table(comment_id uuid,author_user_id uuid,author_name text,profile_user_id uuid,profile_name text,comment_body text,created_at timestamptz)
language plpgsql stable security definer set search_path=''
as $function$
begin
 if auth.uid() is null or not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
 return query select c.id,c.author_user_id,coalesce(nullif(btrim(ap.display_name),''),'حساب LIORVEN'),
  c.profile_user_id,coalesce(nullif(btrim(pp.display_name),''),'صفحة LIORVEN'),c.body,c.created_at
 from public.social_comments c left join public.profiles ap on ap.id=c.author_user_id
 left join public.profiles pp on pp.id=c.profile_user_id
 where c.status='pending' order by c.created_at asc;
end;
$function$;

create or replace function public.review_social_comment_publication(p_comment_id uuid,p_decision text,p_reason text)
returns void language plpgsql security definer set search_path=''
as $function$
declare v_uid uuid:=auth.uid(); v_comment public.social_comments%rowtype;
begin
 if v_uid is null or not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
 if p_decision not in ('approve','reject') then raise exception 'Invalid publication decision'; end if;
 if p_reason is null or char_length(btrim(p_reason)) not between 5 and 500 then raise exception 'A review reason of 5 to 500 characters is required'; end if;
 select * into v_comment from public.social_comments where id=p_comment_id for update;
 if not found or v_comment.status<>'pending' then raise exception 'Comment is no longer pending'; end if;
 update public.social_comments set status=case when p_decision='approve' then 'visible' else 'removed' end,updated_at=now() where id=p_comment_id;
 perform private.write_audit_event(v_comment.author_user_id,'social_comment',p_comment_id::text,
  case when p_decision='approve' then 'comment_prepublication_approved' else 'comment_prepublication_rejected' end,
  pg_catalog.jsonb_build_object('reason',btrim(p_reason),'profile_user_id',v_comment.profile_user_id));
end;
$function$;

revoke all on function public.get_pending_social_comments() from public,anon;
revoke all on function public.review_social_comment_publication(uuid,text,text) from public,anon;
grant execute on function public.get_pending_social_comments() to authenticated;
grant execute on function public.review_social_comment_publication(uuid,text,text) to authenticated;
comment on function public.add_social_comment(uuid,text) is 'Creates a pending profile comment; it is not public until owner moderation approves it.';
comment on function public.get_pending_social_comments() is 'Owner-only queue of comments awaiting prepublication moderation.';
commit;