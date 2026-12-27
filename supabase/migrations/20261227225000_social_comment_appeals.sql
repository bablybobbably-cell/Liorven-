-- Private appeal workflow for rejected profile comments.
alter table public.social_comments
  add column if not exists rejected_at timestamptz,
  add column if not exists rejected_by uuid references auth.users(id) on delete set null,
  add column if not exists rejection_reason text;

create table if not exists public.social_comment_appeals (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid not null unique references public.social_comments(id) on delete cascade,
  author_user_id uuid not null references auth.users(id) on delete cascade,
  appeal_reason text not null check (char_length(btrim(appeal_reason)) between 5 and 1000),
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  created_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_reason text
);

alter table public.social_comment_appeals enable row level security;
revoke all on public.social_comment_appeals from public, anon, authenticated;

create or replace function public.review_social_comment_publication(
  p_comment_id uuid, p_decision text, p_reason text
) returns void
language plpgsql security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_comment public.social_comments%rowtype;
begin
  if v_uid is null or not private.is_platform_owner() then
    raise exception 'Platform owner access required';
  end if;
  if p_decision is null or p_decision not in ('approve','reject') then
    raise exception 'Invalid publication decision';
  end if;
  if p_reason is null or char_length(btrim(p_reason)) not between 5 and 500 then
    raise exception 'A review reason of 5 to 500 characters is required';
  end if;

  select * into v_comment
  from public.social_comments
  where id=p_comment_id
  for update;

  if not found or v_comment.status<>'pending' then
    raise exception 'Comment is no longer awaiting publication review';
  end if;

  if p_decision='approve' then
    update public.social_comments
      set status='visible', rejected_at=null, rejected_by=null,
          rejection_reason=null, updated_at=now()
    where id=p_comment_id;
  else
    update public.social_comments
      set status='removed', rejected_at=now(), rejected_by=v_uid,
          rejection_reason=btrim(p_reason), updated_at=now()
    where id=p_comment_id;
  end if;

  perform private.write_audit_event(
    v_comment.author_user_id,
    'social_comment',
    p_comment_id::text,
    case when p_decision='approve'
      then 'comment_prepublication_approved'
      else 'comment_prepublication_rejected' end,
    pg_catalog.jsonb_build_object(
      'reason',btrim(p_reason),
      'profile_user_id',v_comment.profile_user_id
    )
  );
end;
$function$;

create or replace function public.submit_social_comment_appeal(
  p_comment_id uuid, p_reason text
) returns uuid
language plpgsql security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_comment public.social_comments%rowtype;
  v_appeal_id uuid;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_reason is null or char_length(btrim(p_reason)) not between 5 and 1000 then
    raise exception 'Appeal reason must contain 5 to 1000 characters';
  end if;

  select * into v_comment
  from public.social_comments
  where id=p_comment_id
  for update;

  if not found or v_comment.author_user_id<>v_uid
     or v_comment.status<>'removed' or v_comment.rejected_at is null then
    raise exception 'Only your pre-publication rejected comments can be appealed';
  end if;

  insert into public.social_comment_appeals(comment_id,author_user_id,appeal_reason)
  values(p_comment_id,v_uid,btrim(p_reason))
  returning id into v_appeal_id;

  perform private.write_audit_event(
    v_uid,'social_comment_appeal',v_appeal_id::text,
    'comment_appeal_submitted',
    pg_catalog.jsonb_build_object('comment_id',p_comment_id)
  );
  return v_appeal_id;
exception when unique_violation then
  raise exception 'An appeal has already been submitted for this comment';
end;
$function$;

create or replace function public.get_my_rejected_social_comments()
returns table(
  comment_id uuid,
  profile_user_id uuid,
  profile_name text,
  comment_body text,
  rejection_reason text,
  rejected_at timestamptz,
  appeal_id uuid,
  appeal_status text,
  appeal_review_reason text
)
language plpgsql stable security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  return query
  select c.id,c.profile_user_id,
    coalesce(nullif(btrim(p.display_name),''),'صفحة LIORVEN'),
    c.body,c.rejection_reason,c.rejected_at,
    a.id,a.status,a.review_reason
  from public.social_comments c
  left join public.profiles p on p.id=c.profile_user_id
  left join public.social_comment_appeals a on a.comment_id=c.id
  where c.author_user_id=auth.uid()
    and c.rejected_at is not null
  order by c.rejected_at desc
  limit 100;
end;
$function$;

create or replace function public.get_pending_social_comment_appeals()
returns table(
  appeal_id uuid,
  comment_id uuid,
  author_user_id uuid,
  author_name text,
  profile_name text,
  comment_body text,
  rejection_reason text,
  appeal_reason text,
  submitted_at timestamptz
)
language plpgsql stable security definer
set search_path to ''
as $function$
begin
  if auth.uid() is null or not private.is_platform_owner() then
    raise exception 'Platform owner access required';
  end if;
  return query
  select a.id,c.id,a.author_user_id,
    coalesce(nullif(btrim(ap.display_name),''),'حساب LIORVEN'),
    coalesce(nullif(btrim(pp.display_name),''),'صفحة LIORVEN'),
    c.body,c.rejection_reason,a.appeal_reason,a.created_at
  from public.social_comment_appeals a
  join public.social_comments c on c.id=a.comment_id
  left join public.profiles ap on ap.id=a.author_user_id
  left join public.profiles pp on pp.id=c.profile_user_id
  where a.status='pending'
  order by a.created_at asc;
end;
$function$;

create or replace function public.review_social_comment_appeal(
  p_appeal_id uuid, p_decision text, p_reason text
) returns void
language plpgsql security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_appeal public.social_comment_appeals%rowtype;
  v_comment public.social_comments%rowtype;
begin
  if v_uid is null or not private.is_platform_owner() then
    raise exception 'Platform owner access required';
  end if;
  if p_decision is null or p_decision not in ('accept','reject') then raise exception 'Invalid appeal decision'; end if;
  if p_reason is null or char_length(btrim(p_reason)) not between 5 and 500 then
    raise exception 'A review reason of 5 to 500 characters is required';
  end if;

  select * into v_appeal from public.social_comment_appeals
  where id=p_appeal_id for update;
  if not found or v_appeal.status<>'pending' then
    raise exception 'Appeal is no longer pending';
  end if;

  select * into v_comment from public.social_comments
  where id=v_appeal.comment_id for update;
  if not found or v_comment.author_user_id<>v_appeal.author_user_id
     or v_comment.rejected_at is null then
    raise exception 'Appealed comment is no longer eligible';
  end if;

  update public.social_comment_appeals
    set status=case when p_decision='accept' then 'accepted' else 'rejected' end,
        reviewed_by=v_uid,reviewed_at=now(),review_reason=btrim(p_reason)
  where id=p_appeal_id;

  if p_decision='accept' then
    -- Acceptance only restores the comment to the publication queue.
    -- It never publishes the text automatically.
    update public.social_comments set status='pending',updated_at=now()
    where id=v_comment.id;
  end if;

  perform private.write_audit_event(
    v_appeal.author_user_id,'social_comment_appeal',p_appeal_id::text,
    case when p_decision='accept' then 'comment_appeal_accepted' else 'comment_appeal_rejected' end,
    pg_catalog.jsonb_build_object(
      'reason',btrim(p_reason),
      'comment_id',v_comment.id,
      'publication_required',p_decision='accept'
    )
  );
end;
$function$;

revoke all on function public.submit_social_comment_appeal(uuid,text) from public,anon;
revoke all on function public.get_my_rejected_social_comments() from public,anon;
revoke all on function public.get_pending_social_comment_appeals() from public,anon;
revoke all on function public.review_social_comment_appeal(uuid,text,text) from public,anon;
grant execute on function public.submit_social_comment_appeal(uuid,text) to authenticated;
grant execute on function public.get_my_rejected_social_comments() to authenticated;
grant execute on function public.get_pending_social_comment_appeals() to authenticated;
grant execute on function public.review_social_comment_appeal(uuid,text,text) to authenticated;
