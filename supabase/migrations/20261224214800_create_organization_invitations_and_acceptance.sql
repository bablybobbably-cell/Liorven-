create table if not exists public.organization_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null,
  invited_role text not null,
  token_hash bytea not null unique,
  status text not null default 'pending',
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  accepted_user_id uuid references auth.users(id) on delete set null,
  revoked_at timestamptz,
  constraint organization_invitations_email_check check (email = lower(btrim(email)) and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  constraint organization_invitations_role_check check (invited_role in ('org_admin','branch_manager','team_manager','technical_director','acting_manager','coach','finance','player','guardian','staff')),
  constraint organization_invitations_status_check check (status in ('pending','accepted','revoked','expired'))
);

create index if not exists organization_invitations_org_created_idx
  on public.organization_invitations (organization_id, created_at desc);
create index if not exists organization_invitations_email_pending_idx
  on public.organization_invitations (organization_id, email, expires_at)
  where status = 'pending';

alter table public.organization_invitations enable row level security;
revoke all on public.organization_invitations from anon, authenticated;
grant select on public.organization_invitations to authenticated;
drop policy if exists organization_invitations_admin_read on public.organization_invitations;
create policy organization_invitations_admin_read
  on public.organization_invitations for select to authenticated
  using (private.has_organization_access(organization_id, true));

create or replace function public.create_organization_invitation(
  p_organization_id uuid,
  p_email text,
  p_role text
)
returns table(invitation_token text, expires_at timestamptz)
language plpgsql
security definer
set search_path = pg_catalog, public, private, extensions, auth
as $function$
declare
  v_user_id uuid := auth.uid();
  v_email text := lower(btrim(coalesce(p_email,'')));
  v_token text;
  v_expires timestamptz := now() + interval '7 days';
  v_actor_role text;
begin
  if v_user_id is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or length(v_email)>254 then
    raise exception 'invalid_email' using errcode='22023';
  end if;
  if p_role not in ('org_admin','branch_manager','team_manager','technical_director','acting_manager','coach','finance','player','guardian','staff') then
    raise exception 'invalid_invitation_role' using errcode='22023';
  end if;
  if not exists (select 1 from public.organizations o where o.id=p_organization_id and o.status='active') then
    raise exception 'organization_not_found_or_inactive';
  end if;
  if not private.has_organization_access(p_organization_id,true) then
    raise exception 'not_authorized' using errcode='42501';
  end if;
  select m.role into v_actor_role
  from public.organization_members m
  where m.organization_id=p_organization_id and m.user_id=v_user_id and m.status='active';
  if v_actor_role <> 'platform_owner' and p_role in ('org_admin','branch_manager','team_manager','technical_director','acting_manager','finance') then
    raise exception 'role_assignment_requires_platform_owner' using errcode='42501';
  end if;
  if exists (
    select 1 from public.organization_members m
    join auth.users u on u.id=m.user_id
    where m.organization_id=p_organization_id and lower(u.email)=v_email and m.status='active'
  ) then raise exception 'user_already_organization_member'; end if;

  update public.organization_invitations
  set status='revoked', revoked_at=now()
  where organization_id=p_organization_id and email=v_email and status='pending';

  v_token := encode(extensions.gen_random_bytes(32),'hex');
  insert into public.organization_invitations
    (organization_id,email,invited_role,token_hash,created_by,expires_at)
  values
    (p_organization_id,v_email,p_role,extensions.digest(v_token,'sha256'),v_user_id,v_expires);

  return query select v_token,v_expires;
end;
$function$;

create or replace function public.accept_organization_invitation(p_token text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, extensions, auth
as $function$
declare
  v_user_id uuid := auth.uid();
  v_user_email text;
  v_invitation public.organization_invitations%rowtype;
begin
  if v_user_id is null then raise exception 'authentication_required' using errcode='28000'; end if;
  select lower(u.email) into v_user_email
  from auth.users u
  where u.id=v_user_id and u.email_confirmed_at is not null;
  if v_user_email is null then raise exception 'verified_email_required' using errcode='42501'; end if;

  select * into v_invitation
  from public.organization_invitations i
  where i.token_hash=extensions.digest(coalesce(p_token,''),'sha256')
  for update;

  if not found then raise exception 'invitation_not_found'; end if;
  if v_invitation.status <> 'pending' then raise exception 'invitation_not_pending'; end if;
  if v_invitation.expires_at <= now() then
    update public.organization_invitations set status='expired' where id=v_invitation.id;
    raise exception 'invitation_expired';
  end if;
  if v_invitation.email <> v_user_email then raise exception 'invitation_email_mismatch' using errcode='42501'; end if;
  if not exists (select 1 from public.organizations o where o.id=v_invitation.organization_id and o.status='active') then
    raise exception 'organization_not_found_or_inactive';
  end if;
  if exists (select 1 from public.organization_members m where m.organization_id=v_invitation.organization_id and m.user_id=v_user_id) then
    raise exception 'user_already_organization_member';
  end if;

  insert into public.organization_members(organization_id,user_id,role,status,invited_by)
  values(v_invitation.organization_id,v_user_id,v_invitation.invited_role,'active',v_invitation.created_by);

  update public.organization_invitations
  set status='accepted',accepted_at=now(),accepted_user_id=v_user_id
  where id=v_invitation.id;
end;
$function$;

create or replace function public.revoke_organization_invitation(p_invitation_id uuid)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare v_org_id uuid;
begin
  select organization_id into v_org_id
  from public.organization_invitations
  where id=p_invitation_id and status='pending'
  for update;
  if v_org_id is null then raise exception 'pending_invitation_not_found'; end if;
  if not private.has_organization_access(v_org_id,true) then raise exception 'not_authorized' using errcode='42501'; end if;
  update public.organization_invitations set status='revoked',revoked_at=now() where id=p_invitation_id;
end;
$function$;

revoke all on function public.create_organization_invitation(uuid,text,text) from public, anon;
revoke all on function public.accept_organization_invitation(text) from public, anon;
revoke all on function public.revoke_organization_invitation(uuid) from public, anon;
grant execute on function public.create_organization_invitation(uuid,text,text) to authenticated;
grant execute on function public.accept_organization_invitation(text) to authenticated;
grant execute on function public.revoke_organization_invitation(uuid) to authenticated;
