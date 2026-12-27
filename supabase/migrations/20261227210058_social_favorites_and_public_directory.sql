begin;

create table if not exists public.social_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  favorite_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint social_favorites_pk primary key (user_id, favorite_user_id),
  constraint social_favorites_not_self check (user_id <> favorite_user_id)
);
alter table public.social_favorites enable row level security;
revoke all on table public.social_favorites from public, anon, authenticated;
grant select on table public.social_favorites to authenticated;
drop policy if exists social_favorites_select_own on public.social_favorites;
create policy social_favorites_select_own on public.social_favorites
for select to authenticated using (user_id = (select auth.uid()));

create or replace function private.is_social_profile_public(p_user_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $function$
  select exists (
    select 1 from public.profiles p
    join lateral (
      select ar.role_code from public.account_roles ar
      where ar.user_id = p.id
      order by case when ar.role_code = 'player' then 0 else 1 end, ar.assigned_at desc
      limit 1
    ) role_row on true
    where p.id = p_user_id and p.profile_visibility = 'public'
      and (
        role_row.role_code <> 'player'
        or exists (
          select 1 from public.player_records pr
          where pr.user_id = p.id and pr.registration_status = 'approved'
            and pr.date_of_birth is not null
            and (
              extract(year from age(current_date, pr.date_of_birth)) >= 18
              or exists (
                select 1 from public.guardian_links gl
                where gl.player_user_id = p.id and gl.status = 'active'
                  and gl.can_public_profile = true
              )
            )
        )
      )
  );
$function$;
revoke all on function private.is_social_profile_public(uuid) from public, anon, authenticated;

create or replace function public.get_my_social_favorites()
returns table (user_id uuid, display_name text, account_type text, sport_name text, profile_summary text)
language plpgsql stable security definer set search_path = ''
as $function$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  return query
  select p.id, coalesce(nullif(btrim(p.display_name), ''), 'حساب LIORVEN'),
         role_row.role_code, null::text, p.bio
  from public.social_favorites f
  join public.profiles p on p.id = f.favorite_user_id
  join lateral (
    select ar.role_code from public.account_roles ar where ar.user_id = p.id
    order by case when ar.role_code = 'player' then 0 else 1 end, ar.assigned_at desc limit 1
  ) role_row on true
  where f.user_id = v_uid and private.is_social_profile_public(p.id)
  order by f.created_at desc;
end;
$function$;

create or replace function public.add_social_favorite(p_favorite_user_id uuid)
returns void language plpgsql security definer set search_path = ''
as $function$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_favorite_user_id is null or p_favorite_user_id = v_uid then raise exception 'Invalid favorite target'; end if;
  if not private.is_social_profile_public(p_favorite_user_id) then raise exception 'Favorite target is not an eligible public profile'; end if;
  insert into public.social_favorites(user_id, favorite_user_id)
  values (v_uid, p_favorite_user_id)
  on conflict (user_id, favorite_user_id) do nothing;
end;
$function$;

create or replace function public.remove_social_favorite(p_favorite_user_id uuid)
returns void language plpgsql security definer set search_path = ''
as $function$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  delete from public.social_favorites where user_id = v_uid and favorite_user_id = p_favorite_user_id;
end;
$function$;

create or replace function public.get_public_social_profiles(p_search text default null)
returns table (user_id uuid, display_name text, account_type text, sport_name text, profile_summary text)
language sql stable security definer set search_path = ''
as $function$
  select p.id, coalesce(nullif(btrim(p.display_name), ''), 'حساب LIORVEN'),
         role_row.role_code, null::text, p.bio
  from public.profiles p
  join lateral (
    select ar.role_code from public.account_roles ar where ar.user_id = p.id
    order by case when ar.role_code = 'player' then 0 else 1 end, ar.assigned_at desc limit 1
  ) role_row on true
  where auth.uid() is not null and p.id <> auth.uid()
    and private.is_social_profile_public(p.id)
    and (
      nullif(btrim(p_search), '') is null
      or p.display_name ilike '%' || btrim(p_search) || '%'
      or p.bio ilike '%' || btrim(p_search) || '%'
      or role_row.role_code ilike '%' || btrim(p_search) || '%'
    )
  order by p.display_name nulls last, p.id;
$function$;

create or replace function public.get_platform_owner_social_directory(p_search text default null, p_reason text default null)
returns table (user_id uuid, display_name text, account_type text, sport_name text, profile_summary text)
language plpgsql stable security definer set search_path = ''
as $function$
begin
  if auth.uid() is null or not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
  if length(btrim(coalesce(p_reason, ''))) < 5 then raise exception 'A recorded access reason is required'; end if;
  return query
  select p.id, coalesce(nullif(btrim(p.display_name), ''), 'حساب LIORVEN'),
         role_row.role_code, null::text, p.bio
  from public.profiles p
  join lateral (
    select ar.role_code from public.account_roles ar where ar.user_id = p.id
    order by case when ar.role_code = 'player' then 0 else 1 end, ar.assigned_at desc limit 1
  ) role_row on true
  where p.id <> auth.uid() and private.is_social_profile_public(p.id)
    and (
      nullif(btrim(p_search), '') is null
      or p.display_name ilike '%' || btrim(p_search) || '%'
      or p.bio ilike '%' || btrim(p_search) || '%'
      or role_row.role_code ilike '%' || btrim(p_search) || '%'
    )
  order by p.display_name nulls last, p.id;
end;
$function$;

revoke all on function public.get_my_social_favorites() from public, anon;
revoke all on function public.add_social_favorite(uuid) from public, anon;
revoke all on function public.remove_social_favorite(uuid) from public, anon;
revoke all on function public.get_public_social_profiles(text) from public, anon;
revoke all on function public.get_platform_owner_social_directory(text, text) from public, anon;
grant execute on function public.get_my_social_favorites() to authenticated;
grant execute on function public.add_social_favorite(uuid) to authenticated;
grant execute on function public.remove_social_favorite(uuid) to authenticated;
grant execute on function public.get_public_social_profiles(text) to authenticated;
grant execute on function public.get_platform_owner_social_directory(text, text) to authenticated;
comment on table public.social_favorites is 'Private per-user list of eligible public LIORVEN profiles.';
comment on function public.get_platform_owner_social_directory(text, text) is 'Returns only eligible public profile summaries to the verified platform owner; requires a reason.';

commit;