-- Record organization membership and privilege changes in the private audit trail.
create or replace function private.audit_organization_membership_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if tg_op = 'INSERT' then
    perform private.write_audit_event(
      new.user_id,
      'organization_membership',
      new.id::text,
      'membership_added',
      pg_catalog.jsonb_build_object(
        'organization_id', new.organization_id,
        'role', new.role,
        'status', new.status,
        'invited_by', new.invited_by
      )
    );
    return new;
  elsif tg_op = 'UPDATE' then
    if old.organization_id is distinct from new.organization_id
       or old.user_id is distinct from new.user_id
       or old.role is distinct from new.role
       or old.status is distinct from new.status then
      perform private.write_audit_event(
        new.user_id,
        'organization_membership',
        new.id::text,
        'membership_changed',
        pg_catalog.jsonb_build_object(
          'organization_id_old', old.organization_id,
          'organization_id_new', new.organization_id,
          'role_old', old.role,
          'role_new', new.role,
          'status_old', old.status,
          'status_new', new.status,
          'invited_by', new.invited_by
        )
      );
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    perform private.write_audit_event(
      old.user_id,
      'organization_membership',
      old.id::text,
      'membership_removed',
      pg_catalog.jsonb_build_object(
        'organization_id', old.organization_id,
        'role', old.role,
        'status', old.status,
        'invited_by', old.invited_by
      )
    );
    return old;
  end if;
  return null;
end;
$function$;

revoke all on function private.audit_organization_membership_change() from public, anon, authenticated;

drop trigger if exists audit_organization_membership_change on public.organization_members;
create trigger audit_organization_membership_change
after insert or update or delete on public.organization_members
for each row execute function private.audit_organization_membership_change();
