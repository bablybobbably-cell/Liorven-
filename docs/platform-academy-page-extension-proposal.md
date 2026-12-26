# Academy pages — verified platform-page extension proposal

Date: 2026-12-26
Target branch: `liorven-e-academy-v1`
Database: Supabase project `fclcbmcwiljtlbrmmfei`
Status: proposal only; not applied.

## Verified current implementation

Read-only inspection confirmed that the existing page-network UI uses these RPCs:
- `get_active_platform_pages()`
- `get_my_platform_page_applications()`
- `get_platform_page_applications_admin()`
- `submit_platform_page_application(...)`
- `review_platform_page_application(...)`

The current database accepts only `page_type IN ('club','news')` in both `platform_page_applications` and `platform_pages`. The submit RPC independently rejects every other type. The UI also currently exposes club and news only. Therefore an academy option must not be added to the UI alone: it would fail at the database constraint/RPC layer.

The existing page-network records are LIORVEN directory pages, not the canonical `organizations` / `academies` records. Approval currently activates a directory page; it does not create or verify an actual organization, academy, branch, or team.

## Approved product boundary

- Keep club and academy directory pages on one shared page-network workflow.
- Keep news pages separate as an editorial source type; do not turn a news page into an organization.
- A club/academy directory approval must not itself create organization memberships, teams, player records, affiliations, or guardian access.
- Actual club/academy operational management remains on the existing organization/academy data model and requires a separate owner-reviewed registration/linking flow.
- Existing canonical player identity remains `player_records.user_id`. No duplicate player record is created by directory approval.
- No public roster, minor profile, attendance, guardian, or private media fields are added to the directory projection.

## Required database migration (future, after review)

1. Extend the page-type checks on both tables to include `academy`, preserving `club` and `news`.
2. Update `submit_platform_page_application` so it accepts exactly `club`, `academy`, and `news`; continue requiring age-group details for clubs, and define whether academy age groups are optional or required before migration approval.
3. Preserve duplicate-active-application checks scoped by normalized page name and page type.
4. Preserve the owner-only guard in `review_platform_page_application`; only owner approval activates the public directory page.
5. Keep `get_active_platform_pages` restricted to active rows and expose only the existing public projection. Keep applicant contact details out of the public RPC.
6. Review and explicitly set function grants after migration. Current inspected grants show authenticated execution for the five RPCs; anonymous execution was not present in the inspected routine privilege result. Do not broaden to anon without a separate public-access review.
7. Preserve the existing RLS boundaries: applicant reads own application; owner reads/reviews all; active directory pages are readable to authenticated users. If anonymous browsing is required later, design a separate minimal projection and grant review rather than exposing application tables.

## UI work required after migration

- Add an academy option to the application form and directory filter.
- For academy applications, collect name, city, source URL, short description, responsible contact, and optionally age coverage; do not request player rosters.
- Keep separate status labels and owner review in the existing shared workflow.
- Display only the approved public projection.
- Add an organization-detail page only after a page is selected from the approved directory. It may show approved public identity, summary, and safe public updates; team/roster tabs must remain hidden unless a separate permissioned endpoint is ready.

## Acceptance and security checks

- `club`, `academy`, and `news` submissions are accepted; unknown page types are rejected.
- Club submission without required age coverage is rejected.
- Duplicate active applications of the same type/name are rejected; a different type is evaluated independently.
- Applicants can read only their own requests.
- Non-owner cannot call admin review successfully, even if they can execute the RPC.
- Non-owner cannot approve, activate, or deactivate a page.
- Pending/rejected/inactive pages never appear in the active directory RPC.
- Public directory output contains no applicant phone/email, internal review note, membership, player, guardian, attendance, or media data.
- Directory approval does not create an organization, academy, team, player, membership, or affiliation as a side effect.
- Existing club/news behavior remains unchanged after the extension.

## Read-only security observations

- The five inspected functions are SECURITY DEFINER with a fixed `search_path` of `pg_catalog, public`.
- Owner review RPC explicitly checks `private.is_platform_owner()`.
- The active-page RPC returns only directory fields; the admin RPC returns applicant contact fields and has an explicit owner check.
- Current table RLS policies inspected: applicant-or-owner read for applications; active-or-owner read for directory pages. No policies were returned for anonymous roles.
- The public page network is therefore authenticated-user readable under the inspected policy, not anonymous-user readable.

## Not done / not claimed

- No migration file applied to Supabase.
- No table constraints, functions, grants, RLS policies, or data changed.
- No academy option has been added to the UI, because the live database rejects it today.
- No real organization or academy profile has been created or linked.
- No roster or minor data is exposed.
- No production deploy or PR merge.
