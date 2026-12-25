-- A club claim must not become "linked" unless the player's identity is approved.
-- The claim lock and player-record share lock keep the decision consistent for this transaction.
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
  if not private.is_platform_owner() then
    raise exception 'Platform owner access required';
  end if;

  -- Lock the active club row so it cannot be deactivated while this link is created.
  perform 1
  from public.organizations o
  where o.id = p_organization_id
    and o.organization_type = 'club'
    and o.status = 'active'
  for share;

  if not found then
    raise exception 'Active club not found';
  end if;

  select c.player_user_id
    into v_user_id
  from public.player_club_affiliation_claims c
  where c.id = p_claim_id
    and c.status = 'pending'
  for update;

  if v_user_id is null then
    raise exception 'Pending player club claim not found';
  end if;

  -- Fail closed: do not mark a claim linked before identity approval exists.
  select pr.date_of_birth, pr.playing_position
    into v_birth_date, v_position
  from public.player_records pr
  where pr.user_id = v_user_id
    and pr.registration_status = 'approved'
    and pr.verified_at is not null
  for share;

  if not found then
    raise exception 'Player identity must be approved before club linking';
  end if;

  update public.player_club_affiliation_claims
  set status = 'linked',
      organization_id = p_organization_id,
      linked_by = auth.uid(),
      linked_at = now(),
      updated_at = now()
  where id = p_claim_id
    and status = 'pending';

  if not found then
    raise exception 'Pending player club claim changed during linking';
  end if;

  select coalesce(nullif(btrim(p.display_name), ''), split_part(u.email, '@', 1))
    into v_name
  from auth.users u
  left join public.profiles p on p.id = u.id
  where u.id = v_user_id;

  select p.id
    into v_player_id
  from public.players p
  where p.organization_id = p_organization_id
    and p.user_id = v_user_id
  limit 1;

  if v_player_id is null then
    insert into public.players(
      organization_id, branch_id, full_name, gender, status,
      birth_date, primary_position, user_id
    ) values (
      p_organization_id, null, coalesce(v_name, 'لاعب LIORVEN'),
      'male', 'active', v_birth_date, v_position, v_user_id
    )
    returning id into v_player_id;
  end if;

  select pa.id
    into v_affiliation_id
  from public.player_affiliations pa
  where pa.player_user_id = v_user_id
    and pa.organization_id = p_organization_id
    and pa.entity_type = 'club'
    and pa.status = 'active'
  limit 1;

  if v_affiliation_id is null then
    insert into public.player_affiliations(
      player_user_id, player_id, entity_type, organization_id, academy_id,
      branch_id, team_id, status, source, created_by
    ) values (
      v_user_id, v_player_id, 'club', p_organization_id, null,
      null, null, 'active', 'admin', auth.uid()
    );
  end if;
end;
$$;
