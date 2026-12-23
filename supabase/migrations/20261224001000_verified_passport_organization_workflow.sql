-- LIORVEN Verified passport: authenticated evidence submission and organization review.
-- Documents stay in the existing private verification bucket.
-- No migration is applied to production by authoring this file.

begin;

create unique index if not exists player_passport_verifications_one_open_request_uidx
  on public.player_passport_verifications(player_user_id, organization_id)
  where status in ('submitted','under_review');

-- Players/authorized guardians upload into:
-- <uploader-auth-uid>/passport/<player-user-uid>/<filename>
drop policy if exists liorven_passport_docs_upload_approved_player on storage.objects;
create policy liorven_passport_docs_upload_approved_player
on storage.objects
for insert to authenticated
with check (
  bucket_id = 'liorven-player-verification'
  and (storage.foldername(name))[1] = auth.uid()::text
  and (storage.foldername(name))[2] = 'passport'
  and (storage.foldername(name))[3] is not null
  and exists (
    select 1
    from public.player_records pr
    where pr.user_id = nullif((storage.foldername(name))[3], '')::uuid
      and pr.registration_status = 'approved'
      and (
        (pr.user_id = auth.uid()
          and pr.date_of_birth <= (current_date - interval '18 years')::date)
        or private.guardian_has_player_permission(pr.user_id, auth.uid(), 'assist_registration')
      )
  )
);

create or replace function private.can_review_passport_document(p_object_name text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select
    private.is_platform_owner()
    or exists (
      select 1
      from public.player_passport_verifications v
      join public.organization_members m
        on m.organization_id = v.organization_id
       and m.user_id = auth.uid()
       and m.status = 'active'
       and m.role in ('org_admin','technical_director','acting_manager')
      join public.organizations o
        on o.id = v.organization_id
       and o.status = 'active'
      where v.status in ('submitted','under_review','verified')
        and v.evidence @> jsonb_build_array(jsonb_build_object('path', p_object_name))
    )
    or exists (
      select 1
      from public.player_records pr
      where (storage.foldername(p_object_name))[2] = 'passport'
        and pr.user_id::text = (storage.foldername(p_object_name))[3]
        and (
          pr.user_id = auth.uid()
          or private.guardian_has_player_permission(pr.user_id, auth.uid(), 'assist_registration')
        )
    );
$function$;

revoke all on function private.can_review_passport_document(text) from public, anon;
grant execute on function private.can_review_passport_document(text) to authenticated;

drop policy if exists liorven_passport_docs_read_authorized_reviewer on storage.objects;
create policy liorven_passport_docs_read_authorized_reviewer
on storage.objects
for select to authenticated
using (
  bucket_id = 'liorven-player-verification'
  and private.can_review_passport_document(name)
);

create or replace function public.request_player_passport_verification(
  p_player_user_id uuid,
  p_organization_id uuid,
  p_evidence_paths text[]
) returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog','public','private','storage'
as $function$
declare
  v_uid uuid := auth.uid();
  v_birth date;
  v_request_id uuid;
  v_evidence jsonb;
  v_path text;
  v_count integer;
  v_valid_count integer;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_player_user_id is null or p_organization_id is null then
    raise exception 'player_and_organization_required' using errcode='22023';
  end if;
  if p_evidence_paths is null
     or cardinality(p_evidence_paths) < 1
     or cardinality(p_evidence_paths) > 8 then
    raise exception 'between_one_and_eight_evidence_files_required' using errcode='22023';
  end if;

  select date_of_birth into v_birth
  from public.player_records
  where user_id = p_player_user_id
    and registration_status = 'approved';
  if not found then
    raise exception 'approved_player_record_required' using errcode='P0002';
  end if;

  if v_birth > (current_date - interval '18 years')::date
     and p_player_user_id = v_uid then
    raise exception 'guardian_must_submit_for_minor' using errcode='42501';
  end if;

  if not (
    p_player_user_id = v_uid
    or private.guardian_has_player_permission(p_player_user_id, v_uid, 'assist_registration')
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  if not exists (
    select 1
    from public.player_affiliations pa
    join public.organizations o on o.id = pa.organization_id
    where pa.player_user_id = p_player_user_id
      and pa.organization_id = p_organization_id
      and pa.status = 'active'
      and pa.ended_at is null
      and o.status = 'active'
      and o.organization_type in ('club','academy')
  ) then
    raise exception 'active_player_affiliation_required' using errcode='42501';
  end if;

  if exists (
    select 1
    from unnest(p_evidence_paths) as ep(path)
    where ep.path is null
       or ep.path = ''
       or ep.path like '%..%'
       or ep.path not like v_uid::text || '/passport/' || p_player_user_id::text || '/%'
  ) then
    raise exception 'invalid_evidence_storage_path' using errcode='22023';
  end if;

  select count(distinct ep.path)::integer into v_count
  from unnest(p_evidence_paths) as ep(path);
  if v_count <> cardinality(p_evidence_paths) then
    raise exception 'duplicate_evidence_path' using errcode='22023';
  end if;

  select count(*)::integer into v_valid_count
  from storage.objects so
  where so.bucket_id = 'liorven-player-verification'
    and so.name = any(p_evidence_paths)
    and coalesce(so.metadata->>'mimetype','') in ('application/pdf','image/jpeg','image/png')
    and case
      when coalesce(so.metadata->>'size','') ~ '^[0-9]+

  if v_valid_count <> cardinality(p_evidence_paths) then
    raise exception 'evidence_file_missing_or_invalid_type_or_size' using errcode='22023';
  end if;

  select jsonb_agg(jsonb_build_object('path', ep.path) order by ep.path)
    into v_evidence
  from unnest(p_evidence_paths) as ep(path);

  insert into public.player_passport_verifications(
    player_user_id, organization_id, submitted_by, status, evidence, submitted_at, created_at, updated_at
  ) values (
    p_player_user_id, p_organization_id, v_uid, 'submitted', v_evidence, now(), now(), now()
  ) returning id into v_request_id;

  insert into public.player_passport_profiles(
    player_user_id, verified_passport_status, verified_passport_at, created_at, updated_at
  ) values (
    p_player_user_id, 'requested', null, now(), now()
  )
  on conflict (player_user_id) do update
    set verified_passport_status = 'requested',
        verified_passport_at = null,
        updated_at = now();

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,p_player_user_id,'player_passport_verification',v_request_id::text,
    'passport_verification_submitted',
    jsonb_build_object('organization_id',p_organization_id,'evidence_count',cardinality(p_evidence_paths))
  );

  return v_request_id;
end;
$function$;

create or replace function public.review_player_passport_verification(
  p_verification_id uuid,
  p_decision text,
  p_reason text default null
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog','public','private','storage'
as $function$
declare
  v_uid uuid := auth.uid();
  v_request public.player_passport_verifications%rowtype;
  v_is_owner boolean;
  v_role_allowed boolean;
  v_evidence_count integer;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_verification_id is null
     or p_decision is null
     or p_decision not in ('under_review','verified','rejected') then
    raise exception 'valid_request_and_decision_required' using errcode='22023';
  end if;
  if p_reason is not null and char_length(p_reason) > 2000 then
    raise exception 'review_reason_too_long' using errcode='22023';
  end if;

  select * into v_request
  from public.player_passport_verifications
  where id = p_verification_id
  for update;
  if not found then
    raise exception 'verification_request_not_found' using errcode='P0002';
  end if;
  if v_request.status not in ('submitted','under_review') then
    raise exception 'verification_request_not_open' using errcode='55000';
  end if;
  if v_request.submitted_by = v_uid then
    raise exception 'submitter_cannot_review_own_request' using errcode='42501';
  end if;

  if not exists (
    select 1 from public.organizations o
    where o.id = v_request.organization_id
      and o.status = 'active'
      and o.organization_type in ('club','academy')
  ) then
    raise exception 'active_club_or_academy_required' using errcode='42501';
  end if;

  v_is_owner := private.is_platform_owner();
  select exists (
    select 1
    from public.organization_members m
    join public.organizations o on o.id = m.organization_id
    where m.organization_id = v_request.organization_id
      and m.user_id = v_uid
      and m.status = 'active'
      and o.status = 'active'
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_role_allowed;

  if not v_is_owner and not v_role_allowed then
    raise exception 'authorized_organization_reviewer_required' using errcode='42501';
  end if;

  if p_decision = 'verified' then
    select count(*)::integer into v_evidence_count
    from jsonb_array_elements(v_request.evidence) as evidence_item(value)
    join storage.objects so
      on so.bucket_id = 'liorven-player-verification'
     and so.name = evidence_item.value->>'path'
    where coalesce(so.metadata->>'mimetype','') in ('application/pdf','image/jpeg','image/png')
      and case
        when coalesce(so.metadata->>'size','') ~ '^[0-9]+
      raise exception 'valid_evidence_required_before_verification' using errcode='22023';
    end if;
    if not exists (
      select 1 from public.player_affiliations pa
      where pa.player_user_id = v_request.player_user_id
        and pa.organization_id = v_request.organization_id
        and pa.status = 'active'
        and pa.ended_at is null
    ) then
      raise exception 'active_player_affiliation_required_at_approval' using errcode='42501';
    end if;
  end if;

  update public.player_passport_verifications
  set status = p_decision,
      reviewed_by = v_uid,
      reviewed_at = now(),
      review_reason = nullif(btrim(p_reason),''),
      updated_at = now()
  where id = p_verification_id;

  update public.player_passport_profiles
  set verified_passport_status = p_decision,
      verified_passport_at = case when p_decision = 'verified' then now() else null end,
      updated_at = now()
  where player_user_id = v_request.player_user_id;

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,v_request.player_user_id,'player_passport_verification',p_verification_id::text,
    'passport_verification_' || p_decision,
    jsonb_build_object('organization_id',v_request.organization_id,'reason',nullif(btrim(p_reason),''),'platform_owner_review',v_is_owner)
  );

  return p_decision;
end;
$function$;

create or replace function public.get_player_passport_verification_status(
  p_player_user_id uuid
) returns table(
  verification_id uuid,
  organization_name text,
  verification_status text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  review_reason text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_player_user_id is null then
    raise exception 'player_required' using errcode='22023';
  end if;
  if not (
    auth.uid() = p_player_user_id
    or private.guardian_has_player_permission(p_player_user_id,auth.uid(),'assist_registration')
    or private.is_platform_owner()
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  return query
  select v.id,o.name,v.status,v.submitted_at,v.reviewed_at,v.review_reason
  from public.player_passport_verifications v
  join public.organizations o on o.id=v.organization_id
  where v.player_user_id=p_player_user_id
  order by v.created_at desc;
end;
$function$;

create or replace function public.list_organization_passport_verification_requests(
  p_organization_id uuid,
  p_status text default null
) returns table(
  verification_id uuid,
  player_user_id uuid,
  verification_status text,
  evidence_paths text[],
  submitted_at timestamptz,
  reviewed_at timestamptz,
  review_reason text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_is_owner boolean;
  v_role_allowed boolean;
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_organization_id is null then
    raise exception 'organization_required' using errcode='22023';
  end if;
  if p_status is not null and p_status not in ('submitted','under_review','verified','rejected','revoked') then
    raise exception 'invalid_status_filter' using errcode='22023';
  end if;

  v_is_owner := private.is_platform_owner();
  select exists (
    select 1
    from public.organization_members m
    join public.organizations o on o.id=m.organization_id
    where m.organization_id=p_organization_id
      and m.user_id=auth.uid()
      and m.status='active'
      and o.status='active'
      and o.organization_type in ('club','academy')
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_role_allowed;

  if not v_is_owner and not v_role_allowed then
    raise exception 'authorized_organization_reviewer_required' using errcode='42501';
  end if;

  return query
  select v.id,v.player_user_id,v.status,
    coalesce(array(
      select evidence_item.value->>'path'
      from jsonb_array_elements(v.evidence) as evidence_item(value)
      where evidence_item.value ? 'path'
    ),array[]::text[]),
    v.submitted_at,v.reviewed_at,v.review_reason
  from public.player_passport_verifications v
  where v.organization_id=p_organization_id
    and (p_status is null and v.status in ('submitted','under_review') or v.status=p_status)
  order by v.submitted_at asc;
end;
$function$;

revoke all on function public.request_player_passport_verification(uuid,uuid,text[]) from public, anon, authenticated;
grant execute on function public.request_player_passport_verification(uuid,uuid,text[]) to authenticated;

revoke all on function public.review_player_passport_verification(uuid,text,text) from public, anon, authenticated;
grant execute on function public.review_player_passport_verification(uuid,text,text) to authenticated;

revoke all on function public.get_player_passport_verification_status(uuid) from public, anon, authenticated;
grant execute on function public.get_player_passport_verification_status(uuid) to authenticated;

revoke all on function public.list_organization_passport_verification_requests(uuid,text) from public, anon, authenticated;
grant execute on function public.list_organization_passport_verification_requests(uuid,text) to authenticated;

comment on function public.request_player_passport_verification(uuid,uuid,text[]) is
  'Creates a LIORVEN Verified review request only for an approved player with an active affiliation and uploader-owned private evidence files.';
comment on function public.review_player_passport_verification(uuid,text,text) is
  'Only an active organization admin, technical director, acting manager, or platform owner may review; submitter cannot self-review.';

commit;

      then (so.metadata->>'size')::bigint between 1 and 10485760
      else false
    end;

  if v_valid_count <> cardinality(p_evidence_paths) then
    raise exception 'evidence_file_missing_or_invalid_type_or_size' using errcode='22023';
  end if;

  select jsonb_agg(jsonb_build_object('path', ep.path) order by ep.path)
    into v_evidence
  from unnest(p_evidence_paths) as ep(path);

  insert into public.player_passport_verifications(
    player_user_id, organization_id, submitted_by, status, evidence, submitted_at, created_at, updated_at
  ) values (
    p_player_user_id, p_organization_id, v_uid, 'submitted', v_evidence, now(), now(), now()
  ) returning id into v_request_id;

  insert into public.player_passport_profiles(
    player_user_id, verified_passport_status, verified_passport_at, created_at, updated_at
  ) values (
    p_player_user_id, 'requested', null, now(), now()
  )
  on conflict (player_user_id) do update
    set verified_passport_status = 'requested',
        verified_passport_at = null,
        updated_at = now();

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,p_player_user_id,'player_passport_verification',v_request_id::text,
    'passport_verification_submitted',
    jsonb_build_object('organization_id',p_organization_id,'evidence_count',cardinality(p_evidence_paths))
  );

  return v_request_id;
end;
$function$;

create or replace function public.review_player_passport_verification(
  p_verification_id uuid,
  p_decision text,
  p_reason text default null
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog','public','private','storage'
as $function$
declare
  v_uid uuid := auth.uid();
  v_request public.player_passport_verifications%rowtype;
  v_is_owner boolean;
  v_role_allowed boolean;
  v_evidence_count integer;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_verification_id is null
     or p_decision not in ('under_review','verified','rejected') then
    raise exception 'valid_request_and_decision_required' using errcode='22023';
  end if;
  if p_reason is not null and char_length(p_reason) > 2000 then
    raise exception 'review_reason_too_long' using errcode='22023';
  end if;

  select * into v_request
  from public.player_passport_verifications
  where id = p_verification_id
  for update;
  if not found then
    raise exception 'verification_request_not_found' using errcode='P0002';
  end if;
  if v_request.status not in ('submitted','under_review') then
    raise exception 'verification_request_not_open' using errcode='55000';
  end if;
  if v_request.submitted_by = v_uid then
    raise exception 'submitter_cannot_review_own_request' using errcode='42501';
  end if;

  if not exists (
    select 1 from public.organizations o
    where o.id = v_request.organization_id
      and o.status = 'active'
      and o.organization_type in ('club','academy')
  ) then
    raise exception 'active_club_or_academy_required' using errcode='42501';
  end if;

  v_is_owner := private.is_platform_owner();
  select exists (
    select 1
    from public.organization_members m
    join public.organizations o on o.id = m.organization_id
    where m.organization_id = v_request.organization_id
      and m.user_id = v_uid
      and m.status = 'active'
      and o.status = 'active'
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_role_allowed;

  if not v_is_owner and not v_role_allowed then
    raise exception 'authorized_organization_reviewer_required' using errcode='42501';
  end if;

  if p_decision = 'verified' then
    select count(*)::integer into v_evidence_count
    from jsonb_array_elements(v_request.evidence) e
    join storage.objects so
      on so.bucket_id = 'liorven-player-verification'
     and so.name = e->>'path'
    where coalesce(so.metadata->>'mimetype','') in ('application/pdf','image/jpeg','image/png')
      and coalesce(nullif(so.metadata->>'size','')::bigint,0) between 1 and 10485760;

    if v_evidence_count < 1 then
      raise exception 'valid_evidence_required_before_verification' using errcode='22023';
    end if;
    if not exists (
      select 1 from public.player_affiliations pa
      where pa.player_user_id = v_request.player_user_id
        and pa.organization_id = v_request.organization_id
        and pa.status = 'active'
        and pa.ended_at is null
    ) then
      raise exception 'active_player_affiliation_required_at_approval' using errcode='42501';
    end if;
  end if;

  update public.player_passport_verifications
  set status = p_decision,
      reviewed_by = v_uid,
      reviewed_at = now(),
      review_reason = nullif(btrim(p_reason),''),
      updated_at = now()
  where id = p_verification_id;

  update public.player_passport_profiles
  set verified_passport_status = p_decision,
      verified_passport_at = case when p_decision = 'verified' then now() else null end,
      updated_at = now()
  where player_user_id = v_request.player_user_id;

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,v_request.player_user_id,'player_passport_verification',p_verification_id::text,
    'passport_verification_' || p_decision,
    jsonb_build_object('organization_id',v_request.organization_id,'reason',nullif(btrim(p_reason),''),'platform_owner_review',v_is_owner)
  );

  return p_decision;
end;
$function$;

create or replace function public.get_player_passport_verification_status(
  p_player_user_id uuid
) returns table(
  verification_id uuid,
  organization_name text,
  verification_status text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  review_reason text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_player_user_id is null then
    raise exception 'player_required' using errcode='22023';
  end if;
  if not (
    auth.uid() = p_player_user_id
    or private.guardian_has_player_permission(p_player_user_id,auth.uid(),'assist_registration')
    or private.is_platform_owner()
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  return query
  select v.id,o.name,v.status,v.submitted_at,v.reviewed_at,v.review_reason
  from public.player_passport_verifications v
  join public.organizations o on o.id=v.organization_id
  where v.player_user_id=p_player_user_id
  order by v.created_at desc;
end;
$function$;

create or replace function public.list_organization_passport_verification_requests(
  p_organization_id uuid,
  p_status text default null
) returns table(
  verification_id uuid,
  player_user_id uuid,
  verification_status text,
  evidence_paths text[],
  submitted_at timestamptz,
  reviewed_at timestamptz,
  review_reason text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_is_owner boolean;
  v_role_allowed boolean;
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_organization_id is null then
    raise exception 'organization_required' using errcode='22023';
  end if;
  if p_status is not null and p_status not in ('submitted','under_review','verified','rejected','revoked') then
    raise exception 'invalid_status_filter' using errcode='22023';
  end if;

  v_is_owner := private.is_platform_owner();
  select exists (
    select 1
    from public.organization_members m
    join public.organizations o on o.id=m.organization_id
    where m.organization_id=p_organization_id
      and m.user_id=auth.uid()
      and m.status='active'
      and o.status='active'
      and o.organization_type in ('club','academy')
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_role_allowed;

  if not v_is_owner and not v_role_allowed then
    raise exception 'authorized_organization_reviewer_required' using errcode='42501';
  end if;

  return query
  select v.id,v.player_user_id,v.status,
    coalesce(array(
      select e->>'path' from jsonb_array_elements(v.evidence) e
      where e ? 'path'
    ),array[]::text[]),
    v.submitted_at,v.reviewed_at,v.review_reason
  from public.player_passport_verifications v
  where v.organization_id=p_organization_id
    and (p_status is null and v.status in ('submitted','under_review') or v.status=p_status)
  order by v.submitted_at asc;
end;
$function$;

revoke all on function public.request_player_passport_verification(uuid,uuid,text[]) from public, anon, authenticated;
grant execute on function public.request_player_passport_verification(uuid,uuid,text[]) to authenticated;

revoke all on function public.review_player_passport_verification(uuid,text,text) from public, anon, authenticated;
grant execute on function public.review_player_passport_verification(uuid,text,text) to authenticated;

revoke all on function public.get_player_passport_verification_status(uuid) from public, anon, authenticated;
grant execute on function public.get_player_passport_verification_status(uuid) to authenticated;

revoke all on function public.list_organization_passport_verification_requests(uuid,text) from public, anon, authenticated;
grant execute on function public.list_organization_passport_verification_requests(uuid,text) to authenticated;

comment on function public.request_player_passport_verification(uuid,uuid,text[]) is
  'Creates a LIORVEN Verified review request only for an approved player with an active affiliation and uploader-owned private evidence files.';
comment on function public.review_player_passport_verification(uuid,text,text) is
  'Only an active organization admin, technical director, acting manager, or platform owner may review; submitter cannot self-review.';

commit;

        then (so.metadata->>'size')::bigint between 1 and 10485760
        else false
      end;

    if v_evidence_count < 1
       or v_evidence_count <> jsonb_array_length(v_request.evidence) then
      raise exception 'valid_evidence_required_before_verification' using errcode='22023';
    end if;
    if not exists (
      select 1 from public.player_affiliations pa
      where pa.player_user_id = v_request.player_user_id
        and pa.organization_id = v_request.organization_id
        and pa.status = 'active'
        and pa.ended_at is null
    ) then
      raise exception 'active_player_affiliation_required_at_approval' using errcode='42501';
    end if;
  end if;

  update public.player_passport_verifications
  set status = p_decision,
      reviewed_by = v_uid,
      reviewed_at = now(),
      review_reason = nullif(btrim(p_reason),''),
      updated_at = now()
  where id = p_verification_id;

  update public.player_passport_profiles
  set verified_passport_status = p_decision,
      verified_passport_at = case when p_decision = 'verified' then now() else null end,
      updated_at = now()
  where player_user_id = v_request.player_user_id;

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,v_request.player_user_id,'player_passport_verification',p_verification_id::text,
    'passport_verification_' || p_decision,
    jsonb_build_object('organization_id',v_request.organization_id,'reason',nullif(btrim(p_reason),''),'platform_owner_review',v_is_owner)
  );

  return p_decision;
end;
$function$;

create or replace function public.get_player_passport_verification_status(
  p_player_user_id uuid
) returns table(
  verification_id uuid,
  organization_name text,
  verification_status text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  review_reason text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_player_user_id is null then
    raise exception 'player_required' using errcode='22023';
  end if;
  if not (
    auth.uid() = p_player_user_id
    or private.guardian_has_player_permission(p_player_user_id,auth.uid(),'assist_registration')
    or private.is_platform_owner()
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  return query
  select v.id,o.name,v.status,v.submitted_at,v.reviewed_at,v.review_reason
  from public.player_passport_verifications v
  join public.organizations o on o.id=v.organization_id
  where v.player_user_id=p_player_user_id
  order by v.created_at desc;
end;
$function$;

create or replace function public.list_organization_passport_verification_requests(
  p_organization_id uuid,
  p_status text default null
) returns table(
  verification_id uuid,
  player_user_id uuid,
  verification_status text,
  evidence_paths text[],
  submitted_at timestamptz,
  reviewed_at timestamptz,
  review_reason text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_is_owner boolean;
  v_role_allowed boolean;
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_organization_id is null then
    raise exception 'organization_required' using errcode='22023';
  end if;
  if p_status is not null and p_status not in ('submitted','under_review','verified','rejected','revoked') then
    raise exception 'invalid_status_filter' using errcode='22023';
  end if;

  v_is_owner := private.is_platform_owner();
  select exists (
    select 1
    from public.organization_members m
    join public.organizations o on o.id=m.organization_id
    where m.organization_id=p_organization_id
      and m.user_id=auth.uid()
      and m.status='active'
      and o.status='active'
      and o.organization_type in ('club','academy')
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_role_allowed;

  if not v_is_owner and not v_role_allowed then
    raise exception 'authorized_organization_reviewer_required' using errcode='42501';
  end if;

  return query
  select v.id,v.player_user_id,v.status,
    coalesce(array(
      select e->>'path' from jsonb_array_elements(v.evidence) e
      where e ? 'path'
    ),array[]::text[]),
    v.submitted_at,v.reviewed_at,v.review_reason
  from public.player_passport_verifications v
  where v.organization_id=p_organization_id
    and (p_status is null and v.status in ('submitted','under_review') or v.status=p_status)
  order by v.submitted_at asc;
end;
$function$;

revoke all on function public.request_player_passport_verification(uuid,uuid,text[]) from public, anon, authenticated;
grant execute on function public.request_player_passport_verification(uuid,uuid,text[]) to authenticated;

revoke all on function public.review_player_passport_verification(uuid,text,text) from public, anon, authenticated;
grant execute on function public.review_player_passport_verification(uuid,text,text) to authenticated;

revoke all on function public.get_player_passport_verification_status(uuid) from public, anon, authenticated;
grant execute on function public.get_player_passport_verification_status(uuid) to authenticated;

revoke all on function public.list_organization_passport_verification_requests(uuid,text) from public, anon, authenticated;
grant execute on function public.list_organization_passport_verification_requests(uuid,text) to authenticated;

comment on function public.request_player_passport_verification(uuid,uuid,text[]) is
  'Creates a LIORVEN Verified review request only for an approved player with an active affiliation and uploader-owned private evidence files.';
comment on function public.review_player_passport_verification(uuid,text,text) is
  'Only an active organization admin, technical director, acting manager, or platform owner may review; submitter cannot self-review.';

commit;

      then (so.metadata->>'size')::bigint between 1 and 10485760
      else false
    end;

  if v_valid_count <> cardinality(p_evidence_paths) then
    raise exception 'evidence_file_missing_or_invalid_type_or_size' using errcode='22023';
  end if;

  select jsonb_agg(jsonb_build_object('path', ep.path) order by ep.path)
    into v_evidence
  from unnest(p_evidence_paths) as ep(path);

  insert into public.player_passport_verifications(
    player_user_id, organization_id, submitted_by, status, evidence, submitted_at, created_at, updated_at
  ) values (
    p_player_user_id, p_organization_id, v_uid, 'submitted', v_evidence, now(), now(), now()
  ) returning id into v_request_id;

  insert into public.player_passport_profiles(
    player_user_id, verified_passport_status, verified_passport_at, created_at, updated_at
  ) values (
    p_player_user_id, 'requested', null, now(), now()
  )
  on conflict (player_user_id) do update
    set verified_passport_status = 'requested',
        verified_passport_at = null,
        updated_at = now();

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,p_player_user_id,'player_passport_verification',v_request_id::text,
    'passport_verification_submitted',
    jsonb_build_object('organization_id',p_organization_id,'evidence_count',cardinality(p_evidence_paths))
  );

  return v_request_id;
end;
$function$;

create or replace function public.review_player_passport_verification(
  p_verification_id uuid,
  p_decision text,
  p_reason text default null
) returns text
language plpgsql
security definer
set search_path to 'pg_catalog','public','private','storage'
as $function$
declare
  v_uid uuid := auth.uid();
  v_request public.player_passport_verifications%rowtype;
  v_is_owner boolean;
  v_role_allowed boolean;
  v_evidence_count integer;
begin
  if v_uid is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_verification_id is null
     or p_decision not in ('under_review','verified','rejected') then
    raise exception 'valid_request_and_decision_required' using errcode='22023';
  end if;
  if p_reason is not null and char_length(p_reason) > 2000 then
    raise exception 'review_reason_too_long' using errcode='22023';
  end if;

  select * into v_request
  from public.player_passport_verifications
  where id = p_verification_id
  for update;
  if not found then
    raise exception 'verification_request_not_found' using errcode='P0002';
  end if;
  if v_request.status not in ('submitted','under_review') then
    raise exception 'verification_request_not_open' using errcode='55000';
  end if;
  if v_request.submitted_by = v_uid then
    raise exception 'submitter_cannot_review_own_request' using errcode='42501';
  end if;

  if not exists (
    select 1 from public.organizations o
    where o.id = v_request.organization_id
      and o.status = 'active'
      and o.organization_type in ('club','academy')
  ) then
    raise exception 'active_club_or_academy_required' using errcode='42501';
  end if;

  v_is_owner := private.is_platform_owner();
  select exists (
    select 1
    from public.organization_members m
    join public.organizations o on o.id = m.organization_id
    where m.organization_id = v_request.organization_id
      and m.user_id = v_uid
      and m.status = 'active'
      and o.status = 'active'
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_role_allowed;

  if not v_is_owner and not v_role_allowed then
    raise exception 'authorized_organization_reviewer_required' using errcode='42501';
  end if;

  if p_decision = 'verified' then
    select count(*)::integer into v_evidence_count
    from jsonb_array_elements(v_request.evidence) e
    join storage.objects so
      on so.bucket_id = 'liorven-player-verification'
     and so.name = e->>'path'
    where coalesce(so.metadata->>'mimetype','') in ('application/pdf','image/jpeg','image/png')
      and coalesce(nullif(so.metadata->>'size','')::bigint,0) between 1 and 10485760;

    if v_evidence_count < 1 then
      raise exception 'valid_evidence_required_before_verification' using errcode='22023';
    end if;
    if not exists (
      select 1 from public.player_affiliations pa
      where pa.player_user_id = v_request.player_user_id
        and pa.organization_id = v_request.organization_id
        and pa.status = 'active'
        and pa.ended_at is null
    ) then
      raise exception 'active_player_affiliation_required_at_approval' using errcode='42501';
    end if;
  end if;

  update public.player_passport_verifications
  set status = p_decision,
      reviewed_by = v_uid,
      reviewed_at = now(),
      review_reason = nullif(btrim(p_reason),''),
      updated_at = now()
  where id = p_verification_id;

  update public.player_passport_profiles
  set verified_passport_status = p_decision,
      verified_passport_at = case when p_decision = 'verified' then now() else null end,
      updated_at = now()
  where player_user_id = v_request.player_user_id;

  insert into private.audit_events(
    actor_user_id,target_user_id,entity_type,entity_id,event_type,details
  ) values (
    v_uid,v_request.player_user_id,'player_passport_verification',p_verification_id::text,
    'passport_verification_' || p_decision,
    jsonb_build_object('organization_id',v_request.organization_id,'reason',nullif(btrim(p_reason),''),'platform_owner_review',v_is_owner)
  );

  return p_decision;
end;
$function$;

create or replace function public.get_player_passport_verification_status(
  p_player_user_id uuid
) returns table(
  verification_id uuid,
  organization_name text,
  verification_status text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  review_reason text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_player_user_id is null then
    raise exception 'player_required' using errcode='22023';
  end if;
  if not (
    auth.uid() = p_player_user_id
    or private.guardian_has_player_permission(p_player_user_id,auth.uid(),'assist_registration')
    or private.is_platform_owner()
  ) then
    raise exception 'player_or_authorized_guardian_required' using errcode='42501';
  end if;

  return query
  select v.id,o.name,v.status,v.submitted_at,v.reviewed_at,v.review_reason
  from public.player_passport_verifications v
  join public.organizations o on o.id=v.organization_id
  where v.player_user_id=p_player_user_id
  order by v.created_at desc;
end;
$function$;

create or replace function public.list_organization_passport_verification_requests(
  p_organization_id uuid,
  p_status text default null
) returns table(
  verification_id uuid,
  player_user_id uuid,
  verification_status text,
  evidence_paths text[],
  submitted_at timestamptz,
  reviewed_at timestamptz,
  review_reason text
)
language plpgsql
stable
security definer
set search_path to 'pg_catalog','public','private'
as $function$
declare
  v_is_owner boolean;
  v_role_allowed boolean;
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if p_organization_id is null then
    raise exception 'organization_required' using errcode='22023';
  end if;
  if p_status is not null and p_status not in ('submitted','under_review','verified','rejected','revoked') then
    raise exception 'invalid_status_filter' using errcode='22023';
  end if;

  v_is_owner := private.is_platform_owner();
  select exists (
    select 1
    from public.organization_members m
    join public.organizations o on o.id=m.organization_id
    where m.organization_id=p_organization_id
      and m.user_id=auth.uid()
      and m.status='active'
      and o.status='active'
      and o.organization_type in ('club','academy')
      and m.role in ('org_admin','technical_director','acting_manager')
  ) into v_role_allowed;

  if not v_is_owner and not v_role_allowed then
    raise exception 'authorized_organization_reviewer_required' using errcode='42501';
  end if;

  return query
  select v.id,v.player_user_id,v.status,
    coalesce(array(
      select e->>'path' from jsonb_array_elements(v.evidence) e
      where e ? 'path'
    ),array[]::text[]),
    v.submitted_at,v.reviewed_at,v.review_reason
  from public.player_passport_verifications v
  where v.organization_id=p_organization_id
    and (p_status is null and v.status in ('submitted','under_review') or v.status=p_status)
  order by v.submitted_at asc;
end;
$function$;

revoke all on function public.request_player_passport_verification(uuid,uuid,text[]) from public, anon, authenticated;
grant execute on function public.request_player_passport_verification(uuid,uuid,text[]) to authenticated;

revoke all on function public.review_player_passport_verification(uuid,text,text) from public, anon, authenticated;
grant execute on function public.review_player_passport_verification(uuid,text,text) to authenticated;

revoke all on function public.get_player_passport_verification_status(uuid) from public, anon, authenticated;
grant execute on function public.get_player_passport_verification_status(uuid) to authenticated;

revoke all on function public.list_organization_passport_verification_requests(uuid,text) from public, anon, authenticated;
grant execute on function public.list_organization_passport_verification_requests(uuid,text) to authenticated;

comment on function public.request_player_passport_verification(uuid,uuid,text[]) is
  'Creates a LIORVEN Verified review request only for an approved player with an active affiliation and uploader-owned private evidence files.';
comment on function public.review_player_passport_verification(uuid,text,text) is
  'Only an active organization admin, technical director, acting manager, or platform owner may review; submitter cannot self-review.';

commit;
