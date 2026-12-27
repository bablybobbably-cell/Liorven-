create or replace function public.get_platform_owner_social_directory(
  p_search text default null,
  p_reason text default null
)
returns table (
  user_id uuid,
  display_name text,
  account_type text,
  sport_name text,
  profile_summary text
)
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if auth.uid() is null or not private.is_platform_owner() then
    raise exception 'Platform owner access required';
  end if;
  if length(btrim(coalesce(p_reason, ''))) < 5 then
    raise exception 'A recorded access reason is required';
  end if;

  perform private.write_audit_event(
    null::uuid,
    'social_directory',
    'account_profiles',
    'owner_directory_search',
    pg_catalog.jsonb_build_object(
      'reason', btrim(p_reason),
      'search', left(coalesce(btrim(p_search), ''), 100),
      'scope', 'public_and_private_profile_summaries'
    )
  );

  return query
  select p.id,
         coalesce(nullif(btrim(p.display_name), ''), 'حساب LIORVEN'),
         role_row.role_code,
         null::text,
         p.bio
  from public.profiles p
  join lateral (
    select ar.role_code
    from public.account_roles ar
    where ar.user_id = p.id
    order by case when ar.role_code = 'player' then 0 else 1 end, ar.assigned_at desc
    limit 1
  ) role_row on true
  where p.id <> auth.uid()
    and exists (
      select 1
      from public.account_roles ar
      where ar.user_id = p.id
        and (
          ar.role_code <> 'player'
          or exists (
            select 1 from public.player_records pr
            where pr.user_id = p.id
              and pr.registration_status = 'approved'
          )
        )
    )
    and (
      nullif(btrim(p_search), '') is null
      or p.display_name ilike '%' || btrim(p_search) || '%'
      or p.bio ilike '%' || btrim(p_search) || '%'
      or role_row.role_code ilike '%' || btrim(p_search) || '%'
    )
  order by p.display_name nulls last, p.id;
end;
$function$;

revoke all on function public.get_platform_owner_social_directory(text, text) from public, anon;
grant execute on function public.get_platform_owner_social_directory(text, text) to authenticated;

comment on function public.get_platform_owner_social_directory(text, text)
is 'Returns limited profile summaries, including private profiles, only to the verified platform owner; requires and audits an access reason. Does not return contact details, private media, or documents.';