# Academy page-type migration — review-only SQL proposal

Date: 2026-12-26  
Target branch: `liorven-e-academy-v1`  
Supabase project: `fclcbmcwiljtlbrmmfei`  
Status: **proposal only — not executed against any database**

## Scope

Allow `academy` as a third directory page type in the existing club/news application workflow. This is only a directory-application migration; it does not implement operational player affiliations. The separate approved operational rule is one active club per player plus multiple simultaneous academy affiliations, which requires its own schema/data review and migration proposal.

This migration deliberately does **not**:
- create or modify `organizations`, `academies`, branches, teams, memberships, player records, affiliations, guardians, or rosters;
- enforce one active club and multiple active academy affiliations (that belongs to a separate operational-affiliation migration);
- change RLS policies, table grants, RPC grants, or owner-review authorization;
- expose applicant contact details in the active directory;
- add anonymous access;
- change the existing club age-group requirement. Academy age coverage remains optional at this directory-application stage;
- add the academy option to the UI before this migration is applied and tested in an isolated database.

## Verified live definitions used as the baseline

Read-only inspection on 2026-12-26 confirmed:
- `platform_page_applications_page_type_check`: currently `club, news`.
- `platform_pages_page_type_check`: currently `club, news`.
- `platform_club_age_groups_required`: age groups required for club only.
- `platform_page_applications_active_name_idx`: unique active name scoped by `(lower(page_name), page_type)`.
- No triggers were found on either table in the inspected trigger catalog.
- Existing RLS remains applicant-or-owner read for applications and active-or-owner read for directory pages.
- Existing RPCs are SECURITY DEFINER with fixed `search_path = pg_catalog, public`; authenticated EXECUTE was present and anon EXECUTE was absent.
- `submit_platform_page_application(text,text,text,text,text,text,text,text,text)` currently accepts only club/news and requires age groups for club.
- `review_platform_page_application(uuid,text,text)` checks `private.is_platform_owner()` before changing application/page status.

## Preflight checks (run in isolated staging only)

```sql
select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid in (
  'public.platform_page_applications'::regclass,
  'public.platform_pages'::regclass
)
and conname in (
  'platform_page_applications_page_type_check',
  'platform_pages_page_type_check',
  'platform_club_age_groups_required'
);

select indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename = 'platform_page_applications'
  and indexname = 'platform_page_applications_active_name_idx';

select p.oid::regprocedure,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
       p.prosecdef, p.proconfig
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'submit_platform_page_application',
    'review_platform_page_application',
    'get_active_platform_pages',
    'get_my_platform_page_applications',
    'get_platform_page_applications_admin'
  );
```

Stop if the staging definitions differ from the baseline above. Re-audit and revise this proposal rather than applying it blindly.

## Proposed migration SQL

Run only after the preflight succeeds on an isolated staging clone. The transaction makes the constraint and function changes atomic.

```sql
begin;

alter table public.platform_page_applications
  drop constraint platform_page_applications_page_type_check;

alter table public.platform_page_applications
  add constraint platform_page_applications_page_type_check
  check (page_type = any (array['club'::text, 'academy'::text, 'news'::text]));

alter table public.platform_pages
  drop constraint platform_pages_page_type_check;

alter table public.platform_pages
  add constraint platform_pages_page_type_check
  check (page_type = any (array['club'::text, 'academy'::text, 'news'::text]));

create or replace function public.submit_platform_page_application(
  p_page_type text,
  p_page_name text,
  p_source_page_url text,
  p_city text default null::text,
  p_age_groups text default null::text,
  p_description text default null::text,
  p_contact_name text default null::text,
  p_contact_phone text default null::text,
  p_contact_email text default null::text
)
returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $function$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'authentication_required';
  end if;

  if p_page_type is null or p_page_type not in ('club', 'academy', 'news') then
    raise exception 'invalid_page_type';
  end if;

  if p_page_name is null or nullif(btrim(p_page_name), '') is null then
    raise exception 'page_name_required';
  end if;

  if p_contact_name is null or nullif(btrim(p_contact_name), '') is null then
    raise exception 'contact_name_required';
  end if;

  if char_length(btrim(p_page_name)) < 2 or char_length(btrim(p_page_name)) > 160 then
    raise exception 'page_name_length_invalid';
  end if;

  if char_length(btrim(p_contact_name)) < 2 or char_length(btrim(p_contact_name)) > 120 then
    raise exception 'contact_name_length_invalid';
  end if;

  if p_page_type = 'club'
     and nullif(btrim(p_age_groups), '') is null then
    raise exception 'club_age_groups_required';
  end if;

  if p_source_page_url is null or p_source_page_url !~* '^https://' then
    raise exception 'https_url_required';
  end if;

  if exists (
    select 1
    from public.platform_page_applications a
    where lower(a.page_name) = lower(trim(p_page_name))
      and a.page_type = p_page_type
      and a.status in ('submitted', 'reviewing', 'in_progress', 'approved')
  ) then
    raise exception 'duplicate_active_application';
  end if;

  insert into public.platform_page_applications (
    applicant_user_id, page_type, page_name, source_page_url,
    city, age_groups, description, contact_name, contact_phone, contact_email
  )
  values (
    auth.uid(), p_page_type, trim(p_page_name), trim(p_source_page_url),
    nullif(trim(p_city), ''), nullif(trim(p_age_groups), ''),
    nullif(trim(p_description), ''), trim(p_contact_name),
    nullif(trim(p_contact_phone), ''),
    nullif(lower(trim(p_contact_email)), '')
  )
  returning id into v_id;

  return v_id;
end;
$function$;

-- Deliberately no GRANT/REVOKE statements:
-- CREATE OR REPLACE preserves the existing function ACL.
-- Verify the exact ACL below before considering staging complete.

commit;
```

## Post-migration verification (staging)

1. Both page-type constraints include exactly `club`, `academy`, and `news`.
2. The active-name unique index is unchanged and still scopes duplicates by page type.
3. Submit an academy application as an authenticated test user; it succeeds.
4. Submit a club application without age groups; it fails with `club_age_groups_required`.
5. Submit a news application; existing behavior is unchanged.
6. Submit an unknown or NULL page type; it fails with `invalid_page_type`.
7. Submit a NULL source URL; it fails with `https_url_required`.
8. Submit a NULL/blank page name or contact name; it fails with `page_name_required` or `contact_name_required`.
9. Submit page names outside 2–160 characters or contact names outside 2–120 characters; they fail with explicit length-validation errors, matching the live table constraints.
10. A duplicate active academy name is rejected; the same normalized name with a different page type is independently evaluated.
11. A non-owner cannot review or approve; owner review still activates the directory row.
12. Applicant reads remain limited to their own application; owner can review all.
13. Active directory output includes academy rows but no phone, email, review note, membership, player, guardian, attendance, or media data.
14. `anon` still has no EXECUTE on these RPCs; `authenticated` retains its existing EXECUTE.
15. Existing RLS policies, table grants, function security-definer flags, and fixed search paths are unchanged.
16. Approval creates/updates only `platform_pages`; it does not create an operational academy or organization.

## ACL and policy regression query

```sql
select p.oid::regprocedure as signature,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
       p.prosecdef,
       p.proconfig
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'submit_platform_page_application',
    'review_platform_page_application',
    'get_active_platform_pages',
    'get_my_platform_page_applications',
    'get_platform_page_applications_admin'
  )
order by 1;

select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('platform_page_applications', 'platform_pages')
order by tablename, policyname;
```

## Rollback outline

If staging acceptance fails, roll back the transaction before commit. If a committed staging test must be reverted, restore the two page-type checks to `club, news` and restore the exact prior `submit_platform_page_application` body recorded in the verified audit. First confirm no academy applications or pages exist; do not delete user-submitted rows automatically. The rollback is not approved for production use without a fresh data-impact review.

## Explicit non-completion

- This file is a review artifact, not a runnable production migration.
- No SQL in this document has been executed.
- A second static review against the live function and column nullability found that required page/contact names could otherwise fail only at the table constraint; the proposal now rejects NULL/blank values explicitly.
- No live database, UI, RLS, grants, or storage configuration was changed.
- No isolated staging project was available/created, so no migration test or acceptance test is claimed.
- UI support must remain disabled until staging verification passes.
