-- Free-text club affiliation claims for players whose clubs have not joined LIORVEN yet.
create table if not exists public.player_club_affiliation_claims (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null unique references auth.users(id) on delete cascade,
  club_name text not null,
  normalized_club_name text generated always as (lower(regexp_replace(btrim(club_name), '\s+', ' ', 'g'))) stored,
  status text not null default 'pending' check (status in ('pending','linked')),
  organization_id uuid references public.organizations(id) on delete restrict,
  linked_by uuid references auth.users(id) on delete restrict,
  linked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint player_club_claims_name_length check (char_length(btrim(club_name)) between 2 and 160),
  constraint player_club_claims_link_shape check (
    (status = 'pending' and organization_id is null and linked_by is null and linked_at is null)
    or (status = 'linked' and organization_id is not null and linked_by is not null and linked_at is not null)
  )
);

create index if not exists player_club_claims_pending_name_idx
  on public.player_club_affiliation_claims(normalized_club_name, created_at)
  where status = 'pending';

alter table public.player_club_affiliation_claims enable row level security;
revoke all on public.player_club_affiliation_claims from anon, authenticated;

create or replace function public.save_my_player_club_claim(p_club_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_id uuid;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if not exists (select 1 from public.player_records pr where pr.user_id = v_user_id) then
    raise exception 'Create your LIORVEN player record before saving a club';
  end if;
  if p_club_name is null or char_length(btrim(p_club_name)) not between 2 and 160 then
    raise exception 'Club name must contain 2 to 160 characters';
  end if;

  insert into public.player_club_affiliation_claims(player_user_id, club_name)
  values (v_user_id, btrim(p_club_name))
  on conflict (player_user_id) do update
    set club_name = excluded.club_name,
        status = case
          when public.player_club_affiliation_claims.normalized_club_name = lower(regexp_replace(btrim(excluded.club_name), '\s+', ' ', 'g'))
            then public.player_club_affiliation_claims.status
          else 'pending'
        end,
        organization_id = case
          when public.player_club_affiliation_claims.normalized_club_name = lower(regexp_replace(btrim(excluded.club_name), '\s+', ' ', 'g'))
            then public.player_club_affiliation_claims.organization_id
          else null
        end,
        linked_by = case
          when public.player_club_affiliation_claims.normalized_club_name = lower(regexp_replace(btrim(excluded.club_name), '\s+', ' ', 'g'))
            then public.player_club_affiliation_claims.linked_by
          else null
        end,
        linked_at = case
          when public.player_club_affiliation_claims.normalized_club_name = lower(regexp_replace(btrim(excluded.club_name), '\s+', ' ', 'g'))
            then public.player_club_affiliation_claims.linked_at
          else null
        end,
        updated_at = now()
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.get_my_player_club_claim()
returns table(id uuid, club_name text, status text, linked_club_name text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.club_name, c.status, o.name, c.created_at
  from public.player_club_affiliation_claims c
  left join public.organizations o on o.id = c.organization_id
  where c.player_user_id = auth.uid();
$$;

create or replace function public.get_pending_player_club_claims()
returns table(id uuid, player_user_id uuid, player_name text, club_name text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
  return query
    select c.id, c.player_user_id,
      coalesce(nullif(p.display_name,''), split_part(u.email,'@',1)),
      c.club_name, c.created_at
    from public.player_club_affiliation_claims c
    join auth.users u on u.id=c.player_user_id
    left join public.profiles p on p.id=c.player_user_id
    where c.status='pending'
    order by c.created_at asc;
end;
$$;

create or replace function public.get_active_clubs_for_owner()
returns table(id uuid, name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
  return query
    select o.id, o.name
    from public.organizations o
    where o.organization_type='club' and o.status='active'
    order by o.name;
end;
$$;

create or replace function public.link_player_club_claim(p_claim_id uuid, p_organization_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_player_id uuid;
  v_affiliation_id uuid;
  v_name text;
  v_birth_date date;
  v_position text;
begin
  if not private.is_platform_owner() then raise exception 'Platform owner access required'; end if;
  if not exists (
    select 1 from public.organizations o
    where o.id=p_organization_id and o.organization_type='club' and o.status='active'
  ) then raise exception 'Active club not found'; end if;

  select c.player_user_id into v_user_id
  from public.player_club_affiliation_claims c
  where c.id=p_claim_id and c.status='pending'
  for update;
  if v_user_id is null then raise exception 'Pending player club claim not found'; end if;

  update public.player_club_affiliation_claims
  set status='linked', organization_id=p_organization_id,
      linked_by=auth.uid(), linked_at=now(), updated_at=now()
  where id=p_claim_id;

  -- Create the actual club affiliation only after LIORVEN has verified the player's identity.
  select pr.date_of_birth, pr.playing_position
    into v_birth_date, v_position
  from public.player_records pr
  where pr.user_id=v_user_id
    and pr.registration_status='approved'
    and pr.verified_at is not null;

  if found then
    select coalesce(nullif(btrim(p.display_name),''), split_part(u.email,'@',1))
      into v_name
    from auth.users u
    left join public.profiles p on p.id=u.id
    where u.id=v_user_id;

    select p.id into v_player_id
    from public.players p
    where p.organization_id=p_organization_id and p.user_id=v_user_id
    limit 1;

    if v_player_id is null then
      insert into public.players(
        organization_id,branch_id,full_name,gender,status,birth_date,primary_position,user_id
      ) values (
        p_organization_id,null,coalesce(v_name,'لاعب LIORVEN'),'male','active',v_birth_date,v_position,v_user_id
      ) returning id into v_player_id;
    end if;

    select pa.id into v_affiliation_id
    from public.player_affiliations pa
    where pa.player_user_id=v_user_id and pa.organization_id=p_organization_id
      and pa.entity_type='club' and pa.status='active'
    limit 1;

    if v_affiliation_id is null then
      insert into public.player_affiliations(
        player_user_id,player_id,entity_type,organization_id,academy_id,
        branch_id,team_id,status,source,created_by
      ) values (
        v_user_id,v_player_id,'club',p_organization_id,null,
        null,null,'active','admin',auth.uid()
      );
    end if;
  end if;
end;
$$;
revoke all on function public.save_my_player_club_claim(text) from public, anon;
revoke all on function public.get_my_player_club_claim() from public, anon;
revoke all on function public.get_pending_player_club_claims() from public, anon;
revoke all on function public.get_active_clubs_for_owner() from public, anon;
revoke all on function public.link_player_club_claim(uuid, uuid) from public, anon;
grant execute on function public.save_my_player_club_claim(text) to authenticated;
grant execute on function public.get_my_player_club_claim() to authenticated;
grant execute on function public.get_pending_player_club_claims() to authenticated;
grant execute on function public.get_active_clubs_for_owner() to authenticated;
grant execute on function public.link_player_club_claim(uuid, uuid) to authenticated;
