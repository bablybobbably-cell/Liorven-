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

  -- Player invitations create a platform player account, not an organization staff membership.
  if v_invitation.invited_role <> 'player' then
    insert into public.organization_members(organization_id,user_id,role,status,invited_by)
    values(v_invitation.organization_id,v_user_id,v_invitation.invited_role,'active',v_invitation.created_by);
  end if;

  update public.organization_invitations
  set status='accepted',accepted_at=now(),accepted_user_id=v_user_id
  where id=v_invitation.id;
end;
$function$;