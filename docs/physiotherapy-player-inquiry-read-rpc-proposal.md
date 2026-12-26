# LIORVEN — secure physiotherapy inquiry access

Status: **reviewed implementation proposal only**. The live database was inspected read-only; no schema changes have been applied.

## Verified live schema and access model

- RLS is enabled on `public.platform_physiotherapy_inquiries` and `public.platform_physiotherapist_profiles`.
- Each table currently has only its owner-only `FOR ALL` policy, using `private.is_platform_owner()`.
- Authenticated has table-level SELECT grants on both tables. Do **not** add a broad SELECT policy for professionals; that would expose inquiry rows and columns beyond the assigned inbox.
- The player-facing RPC already exists: `public.get_my_physiotherapy_inquiries()`. It is `SECURITY DEFINER`, and returns only `id, subject, status, response, created_at`, scoped to the requester or a guardian with `view_progress` permission.
- No professional-inbox RPC exists yet.
- The inquiry table has `requester_id`, `player_user_id`, `assigned_profile_id`, `requester_is_minor`, `guardian_consent_confirmed`, `response`, `created_at`, and `updated_at`; it has no `responded_at`.
- The verified response function signature is `public.respond_to_physiotherapy_inquiry(p_inquiry_id uuid, p_response text)`. Its current checks require a response of at least 10 characters and an inquiry assigned to the caller's verified, delegated profile. It currently sets `response` and `status='answered'`, but does not update `updated_at`.
- `authenticated` already has `USAGE` on the `private` schema; `anon` does not. Keep this boundary unchanged.

## Recommended SQL change — apply only after explicit approval

Use a narrowly scoped `SECURITY DEFINER` reader in the non-exposed `private` schema, with a public `SECURITY INVOKER` wrapper for the browser RPC. The private reader checks the caller's identity and profile delegation itself. It returns only fields needed by the assigned professional.

```sql
create or replace function private.get_my_assigned_physiotherapy_inquiries()
returns table (
  id uuid,
  subject text,
  question text,
  status text,
  response text,
  created_at timestamptz,
  responded_at timestamptz,
  requester_is_minor boolean
)
language sql
stable
security definer
set search_path = pg_catalog
as $function$
  select
    q.id,
    q.subject,
    q.question,
    q.status,
    q.response,
    q.created_at,
    case when q.response is not null then q.updated_at else null end,
    q.requester_is_minor
  from public.platform_physiotherapy_inquiries q
  join public.platform_physiotherapist_profiles p
    on p.id = q.assigned_profile_id
  where (select auth.uid()) is not null
    and p.user_id = (select auth.uid())
    and p.verification_status = 'verified'
    and p.response_delegated = true
  order by q.created_at desc;
$function$;

revoke all on function private.get_my_assigned_physiotherapy_inquiries()
  from public, anon;
grant execute on function private.get_my_assigned_physiotherapy_inquiries()
  to authenticated;

create or replace function public.get_my_assigned_physiotherapy_inquiries()
returns table (
  id uuid,
  subject text,
  question text,
  status text,
  response text,
  created_at timestamptz,
  responded_at timestamptz,
  requester_is_minor boolean
)
language sql
stable
security invoker
set search_path = pg_catalog
as $function$
  select * from private.get_my_assigned_physiotherapy_inquiries();
$function$;

revoke all on function public.get_my_assigned_physiotherapy_inquiries()
  from public, anon;
grant execute on function public.get_my_assigned_physiotherapy_inquiries()
  to authenticated;
```

### Existing response RPC — preserve its authorization logic

The live function body was inspected. If adding the response timestamp, replace only the update assignment below in the existing function body; preserve its current signature, response-length check, profile ownership check, delegation check, verification check, and failure exception. Do not replace it with a newly simplified function.

```sql
-- Within the existing UPDATE statement:
set response = trim(p_response),
    status = 'answered',
    updated_at = now()
```

The current function already has EXECUTE for `authenticated` and no EXECUTE grant for `anon` or `PUBLIC`; preserve those grants.

## Required verification before activation

1. Anonymous calls to both public RPCs are denied.
2. An unrelated signed-in account receives zero inbox rows.
3. A verified, delegated professional sees only inquiries assigned to their own profile.
4. A verified but non-delegated professional receives zero rows.
5. An unverified professional receives zero rows.
6. A professional cannot SELECT inquiry rows directly; do not add a table SELECT policy.
7. A professional cannot respond to another profile's inquiry.
8. A successful response changes `updated_at`; `responded_at` remains null until a response exists.
9. Player and guardian RPC behavior remains unchanged.
10. Re-run Supabase security advisors and verify function/schema grants after applying.

## Current application state

- Player portal uses the existing player-scoped RPC and renders only the fields it returns.
- Professional portal calls `public.get_my_assigned_physiotherapy_inquiries()`; until the SQL above is reviewed, applied, and tested, the UI intentionally shows a safe unavailable message.
- No production database mutation, deployment, or PR merge has occurred.

## Additional read-only security audit — 2026-12-26

The current Supabase security issue report was reviewed. It reports 64 authenticated-callable `SECURITY DEFINER` functions, one anonymous-callable public passport function, and leaked-password protection disabled. These are lint findings, not proof that all 64 functions are exploitable. Do not revoke all authenticated EXECUTE grants in bulk: many RPCs are deliberately callable and enforce authorization internally.

### Physiotherapy RPC review

The following live definitions and grants were inspected:

- `get_delegated_physiotherapists()`: authenticated-only EXECUTE; returns a limited directory projection (name, city, specialty, qualifications, experience) for verified, delegated profiles with linked accounts. No inquiry content is returned.
- `get_my_physiotherapy_players()`: authenticated-only EXECUTE; scopes approved player records to the player or guardian with `view_progress` permission.
- `get_my_physiotherapy_inquiries()`: authenticated-only EXECUTE; scopes inquiries to the requester or guardian with `view_progress` permission and returns only the five documented fields.
- `submit_physiotherapy_inquiry(...)`: authenticated-only EXECUTE; checks login, approved player record, player/guardian permission, guardian consent for minors, and that the selected professional is verified and delegated before inserting.
- `respond_to_physiotherapy_inquiry(...)`: authenticated-only EXECUTE; checks response length and requires the assigned profile to belong to the caller and remain verified and delegated.
- `link_physiotherapist_account_by_email(...)`, `set_physiotherapist_response_delegation(...)`, and `set_physiotherapy_delegation_limit(...)`: authenticated-only EXECUTE; each checks `private.is_platform_owner()` before changing professional account linkage or delegation.

All inspected physiotherapy RPCs use a fixed `search_path`. The profile and inquiry tables remain owner-only under RLS. No permissions or data were changed during this audit.

### Follow-up items (not applied)

1. Add `updated_at=now()` to the existing response function's UPDATE assignment, preserving every existing authorization check.
2. Implement the professional inbox reader only after reviewing its return columns and validating the private-schema execution boundary with tests.
3. Review the public passport function separately: anonymous access may be intentional for a public player passport, but its returned fields must be checked for private contact, guardian, medical, or identity-document data before changing grants.
4. Enable leaked-password protection in Supabase Auth settings after confirming the project owner's approval and understanding any sign-in UX impact.
5. Triage the remaining authenticated-callable `SECURITY DEFINER` functions individually. No blanket grant revocation is recommended.

### Public player passport function — read-only review

Reviewed live definition and grants for `public.get_public_player_passport(p_player_user_id uuid)`:

- It is `STABLE SECURITY DEFINER` with an empty fixed `search_path`; all referenced relations are schema-qualified.
- EXECUTE is granted to `anon` and `authenticated` (as well as the database owner/service role); no EXECUTE grant to `PUBLIC` was found. Anonymous access therefore appears intentional for a public passport endpoint.
- The query requires `profiles.profile_visibility = 'public'`, an approved player record, and a non-null date of birth. For minors it additionally requires an active guardian link with `can_public_profile = true`.
- The JSON projection contains: profile UUID, display name, calculated age (not date of birth), football positions, nationality, height, weight, preferred foot, jersey number, and skill/achievement title/level/year/organization.
- It does **not** return phone, email, guardian identity/contact, medical information, or identity-document fields.
- `player_profile_entries` currently has only owner-scoped RLS policies (select/insert/update/delete by `user_id = auth.uid()`). The passport function bypasses that RLS by design and includes every row with `entry_type='skill'` or `entry_type='achievement'`; there is no per-entry public-visibility or moderation predicate in this function. As a result, text entered into those fields becomes public whenever the passport itself is public (and, for minors, guardian public-profile consent is active).
- The checked application source files on the development branch did not contain a call to `get_public_player_passport`; no active browser call site was located in `main.jsx` or `clubs-academies-directory.jsx`. This does not rule out an external consumer, so do not remove anonymous EXECUTE solely on this basis.

**Assessment:** no direct private-contact, guardian, medical, or document leakage was found in the returned JSON. The material privacy gap is the absence of a separate publication/approval control for free-text skills and achievements. Before treating this endpoint as production-ready, either (a) explicitly define these fields as public whenever the passport is public and enforce safe-content moderation on entry creation, or (b) add an owner-controlled per-entry publication state and filter the public RPC to published entries only. Also verify the intended external/browser call site before changing anonymous access. No database changes or permission changes were made.

### Medical-network RPC review — read-only

Reviewed the live definitions, EXECUTE ACLs, and RLS policies for the five core medical-network functions:

- `get_delegated_medical_professionals()`: authenticated-only EXECUTE. Returns only professional directory fields for verified, published, delegated profiles with a linked user account.
- `get_my_assigned_medical_inquiries()`: authenticated-only EXECUTE. Joins the assigned professional profile to the caller's `auth.uid()`; requires the profile to remain verified, published, and delegated. Returns only inquiry ID, subject, message, status, and creation time. It does not expose unrelated inquiry rows or player contact fields.
- `get_my_medical_inquiries()`: authenticated-only EXECUTE. Scopes to the original requester or a guardian for whom `private.guardian_has_player_permission(...,'view_progress')` returns true. Returns only ID, subject, status, response, and creation time.
- `submit_medical_inquiry(...)`: authenticated-only EXECUTE. Explicitly rejects a null caller; requires an approved player record, requester identity or guardian `view_progress` permission, guardian consent when the player is a minor, and a verified/published/delegated selected professional.
- `respond_to_medical_inquiry(...)`: authenticated-only EXECUTE. Requires a response of at least 10 characters and the assigned professional profile to belong to the caller and remain verified, published, and delegated; updates response, answered status, responded_at, and updated_at.

Both `platform_medical_inquiries` and `platform_medical_professionals` have RLS enabled and currently expose only owner-wide policies guarded by `private.is_platform_owner()`. No broad professional SELECT policy was found. The shared guardian permission helper uses a fixed empty search_path and checks active guardian links, the requested permission, and adult delegation timestamps for players who have reached adulthood.

**Assessment:** the inspected medical inquiry RPCs have appropriate caller/assignment/guardian checks and limited projections. Keep direct table reads closed; continue using these scoped RPCs. This review did not test with separate live user sessions, so it is a definition-and-policy audit, not an end-to-end authorization test. No schema, grant, policy, or data changes were made.

### Private support / behavioral and mental-health inquiry review — read-only

Reviewed the live definitions, grants, table columns, constraints, and RLS policies for the five private-support RPCs:

- `get_delegated_support_professionals(network_type)`: authenticated-only EXECUTE. Returns only profile ID, name, professional type, and city for verified, published, delegated professionals with a linked account. It does not return contact phone/email, license number, biography, or private inquiry data.
- `get_my_private_support_inquiries()`: authenticated-only EXECUTE. Requires the caller to have at least one linked professional profile that remains verified, published, and delegated; then returns only inquiries assigned to the caller's linked profile(s). It does not return requester identity, player identity, guardian identity, admin notes, or contact fields.
- `get_my_private_support_replies(network_type)`: authenticated-only EXECUTE. Returns only the matching network's inquiry ID, subject, status, professional response, and response timestamp, scoped to the original requester or an active guardian with `view_progress` permission.
- `submit_private_support_inquiry_to_professional(...)`: authenticated-only EXECUTE. Requires authentication, explicit requester consent, an approved player record, requester identity or guardian `view_progress` permission, guardian consent for minors, and a selected professional in the same network who is verified, published, delegated, and linked to an account.
- `respond_to_private_support_inquiry(...)`: authenticated-only EXECUTE. Requires a response of at least 10 characters and the assigned professional profile to belong to the caller and remain verified, published, and delegated; updates response, response timestamp, answered status, and updated timestamp.

Both private-support tables have RLS enabled and only owner-wide policies guarded by `private.is_platform_owner()`; no direct professional or requester table-read policy exists. Table constraints restrict the support network types to `behavioral` and `mental_health`, bound subject/message lengths, and require a non-empty license number before a professional can be marked verified. The professional link is unique per linked user account. All five reviewed RPCs have EXECUTE for `authenticated` and no EXECUTE grant for `anon` or `PUBLIC`; each uses a fixed search_path.

**Privacy consideration:** guardian access to a minor's inquiry replies is explicitly tied to `view_progress` permission. For adults, the shared guardian helper requires a separate active adult delegation and no revocation timestamp. This matches the account-permission model, but the product's "private visit" promise should remain precise: the reviewed functions do not publish visit activity to other players, while an authorized guardian may see the inquiry subject/status/response for a minor. If the intended policy is that even a guardian must not see these sensitive support inquiries, that would require a deliberate product/privacy decision before changing the RPC.

**Assessment:** no cross-user inquiry exposure or direct contact-field leakage was found in these five functions. This is a static definition/policy review; separate-account runtime tests have not been performed. No database schema, grants, policies, or data were changed.

### Public behavioral / mental-health board — publication-control finding

Reviewed the public-board RPCs, table policies, constraints, defaults, and triggers:

- `get_public_support_board(network_type)` returns only posts whose status is `published`, with only post ID, subject, message, and creation time.
- `get_public_support_post_replies(post_id)` returns replies only for a published post and only from professionals who remain verified, published, and delegated. It exposes professional display name/type and the reply, not the requester identity.
- `submit_public_support_post(...)` requires authentication, explicit public consent, an approved player record, requester identity or guardian `view_progress` permission, and guardian consent for a minor.
- Public-post and public-reply tables have RLS enabled with owner-only policies. Their constraints limit networks to `behavioral` and `mental_health`, bound subject/message/reply lengths, and enforce one reply per professional per post.
- All four reviewed RPCs have EXECUTE for `authenticated` and no EXECUTE for `anon` or `PUBLIC`; fixed search_path is configured.

**High-priority publication finding:** `platform_support_public_posts.status` currently defaults to `'published'`. The submit RPC does not override this status, and there is no trigger on the table. Therefore, after a player/guardian gives public consent and submits, the post becomes publicly readable immediately through the public-board RPC. This bypasses LIORVEN's required AI moderation / owner review before publication. Public consent is not a substitute for content moderation, particularly for behavioral and mental-health content.

**Recommendation — not applied:** change the submission workflow so new posts are non-public by default (for example, a pending/review state), and expose them through `get_public_support_board` only after the required moderation and owner approval. This requires coordinated review of the status constraint, table default, admin moderation workflow, and public RPC filter. Do not change the live table or RPC until explicitly approved and tested. No database changes, grants, policies, or data were changed.

### Owner moderation-path follow-up — read-only review

A second read-only catalog scan searched every stored function definition that references `platform_support_public_posts` or `platform_support_public_replies`, and inspected their grants, table triggers, policies, and constraints.

- The only four functions referencing these public-board tables are `get_public_support_board`, `get_public_support_post_replies`, `respond_to_public_support_post`, and `submit_public_support_post`.
- No dedicated owner approval, moderation, or publication RPC was found in that scan.
- Neither public-post nor public-reply table has a user-defined trigger.
- Both tables have only owner-wide RLS policies guarded by `private.is_platform_owner()`; this means an owner can manage rows directly through an appropriately privileged database interface, but it does not establish an in-app moderation workflow.
- The post status constraint currently permits only `published` and `hidden`; there is no `pending` or `rejected` state in the live constraint.
- The four RPCs have EXECUTE for `authenticated`, `postgres`, and `service_role`; no `anon` or `PUBLIC` grant was found.
- The professional reply RPC checks that the target post is already `published`, and requires the caller's linked professional profile to remain verified, published, and delegated. It upserts one reply per professional per post.

**Assessment:** no separate in-app owner moderation path is evidenced by the database functions/triggers inspected. The direct owner RLS policy is not a substitute for a controlled review queue, moderation reason, appeal path, and explicit publish action. This catalog scan cannot rule out moderation implemented outside the database (for example, an application server or dashboard workflow); verify those call sites before designing the final fix. No schema, grants, policies, triggers, rows, deployment, or PR merge were changed.


### Application-code review — public support moderation UI

Reviewed `main.jsx` on `liorven-e-academy-v1` in addition to the database catalog:

- `SupportPublicNetwork` sends public submissions directly to `submit_public_support_post`. On success, the UI tells the user the issue has been published and is available to verified professionals.
- `PublicSupportBoard` reads the public board through `get_public_support_board` and lets a professional with `canRespond` publish a reply through `respond_to_public_support_post`. It contains no pending queue, report/review action, owner approval control, rejection reason, or appeal action.
- `SupportNetworkAdmin` is an owner-only page, but its state and actions cover professional profiles and **private** support inquiries: professional verification/publication/delegation, private inquiry assignment, and private inquiry status updates. It does not load `platform_support_public_posts`, does not call a public-post moderation RPC, and has no controls to approve, reject, hide, or publish public posts.
- The app route exposes `SupportNetworkAdmin` to the platform owner under `support_network_admin`; the reviewed public-board component is used by the public behavioral/mental-health networks and professional pages.
- A repository-wide file listing on the reviewed branch returned 36 tracked files and showed no separate support moderation/admin source file. This is a static source review; it cannot exclude an external dashboard or workflow outside this repository.

**Confirmed application finding:** the reviewed LIORVEN application code does not provide an owner-facing moderation queue or approval UI for public behavioral/mental-health posts. Combined with the live database default of `status='published'`, public submissions are currently designed to become visible immediately after consent, rather than waiting for moderation. The existing owner page for private inquiries must not be mistaken for public-post moderation.

**Required design before implementation:** new public posts should enter a non-public review state; only a dedicated owner-authorized moderation action should publish them after AI checks and human review. The queue should show only the minimum content needed for review, record reviewer/action/time/reason, support rejection and resubmission/appeal as product policy requires, and ensure public read/reply RPCs expose only approved published posts. AI screening must not be treated as a substitute for owner approval. Add tests for anonymous reads, pre-approval invisibility, post-approval visibility, rejection/hidden states, and non-owner attempts to publish.

No application code, database schema, grants, policies, triggers, rows, deployment, or PR merge were changed in this review.


### Owner authorization and audit-log access review — read-only, 2026-12-26

Reviewed the live definitions, grants, audit-table access, and relevant triggers:

- `private.is_platform_owner()` checks for an active `organization_members` row with role `platform_owner` in an active organization.
- The private audit reader `private.read_audit_events(p_limit)` uses a different authorization rule: it accepts any caller with an `account_roles.role_code` of `owner` or `admin`. This does not match the platform-owner predicate used by the current owner administration RPCs. It may be intentional for a broader audit-admin role, but the policy needs an explicit decision; otherwise it risks granting audit visibility to a wider or stale role set.
- The public wrapper `public.read_audit_events(p_limit)` is `SECURITY INVOKER` and delegates to the private reader. Its current EXECUTE ACL lists only `postgres` and `service_role`; it does **not** grant EXECUTE to `authenticated`. The private reader itself has EXECUTE for `authenticated`, but the browser-facing public wrapper remains unavailable to normal signed-in users under the inspected ACL. No application call to `read_audit_events` was found in the reviewed `main.jsx`.
- The private audit table is protected by RLS, has no user-defined policies, and its table ACL in the inspected result grants access only to `postgres`. The private writer is `SECURITY DEFINER` with an empty fixed search_path and EXECUTE only for `postgres`; this supports writes from trusted trigger/function owners rather than direct client writes.
- The audit reader caps requests to 1–200 rows and returns actor/target IDs, entity metadata, event type, and JSON details. Because details may include administrative reasons and other operational metadata, access should remain tightly scoped.
- An audit trigger exists for `account_roles` insert/update/delete. No user-defined audit trigger was found on `organization_members`, `platform_support_professionals`, `platform_support_private_inquiries`, `platform_support_public_posts`, or `platform_support_public_replies`.
- Some sensitive owner operations explicitly insert audit rows (for example, viewing private support inquiries, assigning private inquiries, and changing private inquiry status). However, the support admin UI directly inserts/updates professional profile rows for creation, verification/publication, linking, and profile suspension, while the corresponding reviewed operations do not consistently create audit events. The delegation toggle and account-linking RPC definitions also do not write an audit event. Therefore the audit trail is not complete for all owner actions in the support network.
- The separate `get_platform_security_snapshot()` and `get_platform_admin_management()` functions are `SECURITY DEFINER` and call `private.is_platform_owner()`; they expose selected aggregate/recent audit data to the platform owner. This is distinct from the generic `read_audit_events` endpoint and does not fix its role-check mismatch or missing authenticated EXECUTE grant.

**Assessment and recommendations — not applied:**

1. Decide whether audit-log access belongs only to active platform owners or also to a separately defined admin role. Align the reader's authorization predicate with that decision; do not silently treat `account_roles.owner/admin` as equivalent to an active `organization_members.platform_owner`.
2. If the application needs the generic audit reader, expose it through a narrowly granted authenticated RPC only after aligning the authorization predicate and reviewing every returned `details` field. Otherwise keep it unavailable to browser clients and use the owner-scoped security snapshot or a dedicated minimal audit view.
3. Add explicit audit events for owner changes to professional profiles (create, verify, publish, hide, suspend, link account, delegate/revoke response). Record actor, target profile, old/new state, timestamp, and a required reason. Prefer audited owner-only RPCs over direct browser table updates.
4. For public support post moderation, the eventual review/publish/reject actions must also be audited, including moderation reason and previous/new status.
5. Test positive and negative authorization cases with actual separate sessions: active platform owner, organization admin, legacy account-role admin, ordinary authenticated user, and anonymous user. Also test that audit rows cannot be updated/deleted through exposed client roles.

No role grants, policies, functions, table rows, application code, deployments, or PR state were changed in this review.


### Owner RPC and professional-profile administration review — read-only

Reviewed the live definitions, EXECUTE ACLs, fixed search paths, professional-profile RLS policies, and the `SupportNetworkAdmin` application component.

- The owner-facing RPCs inspected (`get_platform_admin_management`, `get_platform_security_snapshot`, `get_platform_support_inquiries`, `get_platform_support_promotion_requests`, `assign_private_support_inquiry`, `update_platform_support_inquiry`, `update_platform_support_promotion_request`, and the support/medical/physiotherapy account-linking and delegation functions) check `private.is_platform_owner()` before returning owner-only information or making owner-only changes.
- The inspected public-schema RPCs have EXECUTE for `authenticated` and `service_role` (plus postgres owner); no `anon` or `PUBLIC` EXECUTE grant was present in the inspected ACLs. Their search paths are fixed.
- The three professional-profile tables (`platform_support_professionals`, `platform_medical_professionals`, `platform_physiotherapist_profiles`) have RLS enabled and only owner-wide policies whose USING and WITH CHECK expressions call `private.is_platform_owner()`. This keeps direct browser table access owner-scoped; it is not a broad professional read policy.
- `SupportNetworkAdmin` reads and creates support-professional profiles directly through Supabase table queries, and directly updates verification/publication state. Those operations are subject to the owner-only RLS policy, but they do not pass through an audited owner RPC.
- No user-defined audit trigger was found on the three professional-profile tables. The support account-linking and support/medical/physiotherapy delegation RPC definitions inspected also do not insert audit events or call the audit writer. By contrast, inquiry assignment and inquiry status-update RPCs do insert audit events with an administrative reason.
- Therefore the authorization boundary is present, but the audit trail for professional creation, verification/publication/hiding, account linking, and delegation changes is incomplete. The UI's general claim that every sensitive administrative action is recorded is broader than the inspected implementation supports.

**Recommendation — not applied:** route professional-profile creation and verification/publication/hiding through owner-only RPCs that require an administrative reason and write a structured audit event. Add equivalent audit writes to account-linking and delegation/revocation operations. Preserve the current owner-only RLS policies; do not add direct professional SELECT/UPDATE policies. Verify with separate owner, organization-admin, legacy account-role admin, ordinary authenticated, and anonymous sessions before activation.

This was a read-only audit. No database schema, grants, policies, functions, rows, application code, deployment, or PR state were changed.


### Legacy administrator-role boundary review — read-only

Reviewed the live `account_roles` and `organization_members` role counts, SECURITY DEFINER routines that still authorize against `account_roles`, and schema/function ACLs.

- Current live role inventory: `account_roles` contains one `player` row and no `owner` or `admin` rows. `organization_members` contains one active `platform_owner` membership in the active global-platform organization. This means no currently stored legacy owner/admin account role was found in this snapshot.
- The `private` schema grants USAGE to `authenticated`; a number of SECURITY DEFINER functions in that schema also grant EXECUTE to `authenticated`. Their internal role checks therefore remain security-relevant; they are not rendered unreachable merely because they are in a non-public schema.
- Several administrative functions still use legacy `account_roles.role_code IN ('owner','admin')` rather than the active organization membership predicate. Inspected examples include player registration/document review queues and decisions, pending media review/preview, Mix subscription administration/reconciliation, and audit-event reading. A smaller set checks the legacy literal `platform_owner` role. Some routines write audit events, while others (including document/registration review and some administrative reads) do not.
- Newer platform-owner management RPCs such as `get_platform_admin_management`, `get_platform_admin_overview`, `get_platform_security_snapshot`, and the support/medical owner workflows use `private.is_platform_owner()`, which checks an active `platform_owner` organization membership and active organization.
- The public `read_audit_events` wrapper currently has no authenticated EXECUTE grant in its inspected ACL; the private reader has authenticated EXECUTE and uses the legacy `account_roles` owner/admin predicate. The wrapper mismatch remains a separate cleanup item; do not broaden its grant as a quick fix.
- `create_organization_with_owner` permits the first verified account to create the initial `global_platform` organization when none exists; subsequent global-platform creation requires the active platform-owner check. This appears to be a bootstrap path and should be preserved only if it is the intended one-time initialization design.

**Risk assessment:** no live legacy owner/admin rows were found, so the legacy role predicates do not currently authorize any account through those role codes in the inspected inventory. However, because authenticated callers can reach several private SECURITY DEFINER routines, reintroducing an `owner` or `admin` row into `account_roles` could grant legacy administrative access independently of current organization membership. This is a future privilege-drift risk, not evidence of a current unauthorized account.

**Recommendation — not applied:** define one canonical authorization rule for all platform-wide administrative actions. Migrate legacy admin routines to `private.is_platform_owner()` (or a narrowly scoped organization-role predicate where a real organization admin is intended), then remove obsolete legacy-role paths only after reviewing every caller and migration dependency. Add audit events to document/registration review and sensitive admin operations. Keep the first-platform bootstrap path explicit and single-use. Test role matrix in isolated sessions before changing live policy.

No schema, grants, policies, functions, rows, application code, deployment, or PR state were changed during this review.


### Player verification and media moderation — read-only review (2026-12-26)

Reviewed the live definitions, grants, RLS policies, triggers, and the development-branch application source for:
`private.get_player_review_queue`, `private.review_player_document`, `private.review_player_registration`, `private.get_pending_media_preview_source`, `private.list_pending_media`, and `private.review_media_asset`.

#### Authorization boundary

- All six functions are `SECURITY DEFINER`, use an empty fixed `search_path`, and have EXECUTE granted to `authenticated` (plus database owner); no anon/PUBLIC EXECUTE was present in the inspected ACLs.
- All six authorize by checking `public.account_roles.role_code IN ('owner','admin')`, not the canonical active-organization `private.is_platform_owner()` predicate.
- The live `account_roles` inventory currently contains exactly one row, with role code `player`; no legacy `owner` or `admin` rows currently exist. This is therefore a future privilege-drift risk, not evidence that a current account is receiving these legacy privileges.
- `player_records`, `player_documents`, and `media_assets` all have RLS enabled (not FORCE RLS).
- `player_records` policies are self-scoped for INSERT/SELECT/UPDATE. `player_documents` allows the player to INSERT a pending document and allows SELECT by the player or a legacy owner/admin. `media_assets` allows the owner to INSERT a pending asset, and SELECT by the owner or legacy owner/admin. Its UPDATE policy also names legacy owner/admin, but the inspected table grants to `authenticated` include only INSERT/SELECT, not UPDATE; that policy alone does not provide a client UPDATE privilege.
- The player-document and media tables expose storage paths through scoped review functions; keep those functions restricted to the intended reviewer role and do not add broad table reads.

#### Review and transition checks

- `get_player_review_queue()` returns submitted/under-review player records and associated document metadata, including date of birth and storage path. It is restricted by its legacy owner/admin check.
- `review_player_document(...)` accepts only approved/rejected, requires a non-empty rejection reason, and updates only a pending document. The review-status trigger `audit_player_document_review` records status changes through `private.write_audit_event`. Correction to the earlier preliminary note: document reviews are audited by this trigger even though the RPC body itself does not call the audit writer.
- `review_player_registration(...)` accepts only approved/rejected, requires a reason for rejection, and refuses approval unless at least one document is already approved. It updates only submitted/under-review registrations.
- The `player_records` transition guard permits submission only from incomplete/rejected to submitted, requires verified email and phone, and requires at least one pending/approved verification document. It stamps submitted time and clears prior review fields.
- The `audit_player_registration_change` trigger records registration-status changes and birth-date corrections. Correction to the earlier preliminary note: registration review status changes are audited by this trigger.
- `list_pending_media(...)` clamps page size to 1–100 and returns only pending assets. `get_pending_media_preview_source(...)` returns the storage path and MIME type only for a pending item.
- `review_media_asset(...)` accepts only approved/rejected, requires a reason for rejection, updates only pending items, stamps reviewer/time, truncates the reason to 1,000 characters, and writes an audit event. Its returned row is the updated media record.

#### Application wiring

- The checked `main.jsx` on `liorven-e-academy-v1` contains no references to these six review functions and no matching player-document/media review queue UI or RPC calls.
- Thus the database review functions exist, but this branch's checked main application file does not currently expose an owner-facing workflow to invoke them. This does not rule out a separate external client, but none was identified in the checked source.
- The existing player flow can upload documents and submit registration, but that is not proof that the owner review queue is operational in the UI.

**Assessment and recommendations — not applied:** migrate these reviewer checks to the canonical active platform-owner authorization model only after reviewing all intended operator roles and callers; preserve the existing narrow projections, pending-only state guards, required rejection reasons, document-before-registration approval rule, and audit triggers. Build or restore a dedicated owner review UI that calls the scoped RPCs rather than opening broad table access. Add separate-session tests for active platform owner, organization admin, legacy account role admin, ordinary player, and anon; verify storage-object access separately from database row access. No database schema, grants, policies, functions, rows, application code, deployment, or PR state were changed in this review.


#### Verification-document and media Storage access — read-only follow-up (2026-12-26)

Inspected `storage.buckets` and all current `storage.objects` policies relevant to the player-verification and media buckets.

- `liorven-player-verification` is private, limited to 10 MiB, and accepts PDF/JPEG/PNG. Upload is restricted to the authenticated player's own folder and to records in incomplete/rejected state. Read is restricted to the player's own folder or the legacy `account_roles` owner/admin predicate.
- `liorven-media` is private and allows JPEG/PNG/WebP/MP4/WebM/QuickTime uploads. Ordinary media uploads are restricted to the caller's own folder. The ordinary media read policy allows the owner folder or the same legacy owner/admin predicate.
- The photographer-specific media policies separately use `private.is_platform_owner()` or the assigned photographer/request state for the `photographers/<request-id>/...` path. Those scoped photographer policies are distinct from the legacy general-media reviewer policies.
- No public bucket exposure was found for either bucket. This is a policy/bucket configuration inspection; signed URL issuance, object-level runtime access, and actual download behavior were not exercised.

**Assessment:** private bucket settings and owner-folder upload rules are positive controls. The legacy owner/admin role check is repeated in both document and general-media Storage read policies, so migrating only the six SQL functions would leave an inconsistent authorization boundary. Any future hardening should review the SQL RPCs, table RLS, and Storage policies together, and preserve the separate photographer assignment rules. No Storage settings, policies, buckets, objects, database objects, application code, deployment, or PR state were changed.


### Signed-URL and end-to-end review-path check (2026-12-26)

Checked the current `main.jsx` call sites, relevant SQL function ACLs, Storage object policies, and current Supabase Storage documentation.

- Supabase signed URL creation requires `SELECT` on the target `storage.objects` object. A private bucket does not make a signed URL permanent/public; it is a time-limited bearer link. Current application call sites use short lifetimes (60 seconds for most document/media opens, 300 seconds for photographer delivery).
- The player verification bucket is private. The Storage policy allows the player to read only their own folder, and the legacy owner/admin predicate to read reviewer files. The frontend's current player-document flow uploads the file and inserts its metadata, but no `createSignedUrl` call for `liorven-player-verification` was found in `main.jsx`.
- The six review functions have a split exposure model: their `private.*` implementations are SECURITY DEFINER and grant EXECUTE to `authenticated`, while the corresponding `public.*` wrappers grant EXECUTE only to `service_role` (and postgres). This means the public wrappers are not directly callable by the browser's authenticated session. The private implementations remain reachable to authenticated users because the private schema is exposed to them, and each currently relies on the legacy owner/admin predicate.
- No calls to `get_player_review_queue`, `review_player_document`, `review_player_registration`, `list_pending_media`, `get_pending_media_preview_source`, or `review_media_asset` were found in the checked `main.jsx`. The owner-facing end-to-end review UI and a safe browser-to-server signed-preview flow therefore remain absent from this checked application branch.
- The public wrappers being service_role-only is a good restriction for server-side mediation, but no matching Edge Function/server endpoint or application call path was identified in this review. Do not place a service-role key in the browser to work around this.
- The app's other signed URL call sites were inspected as a pattern only; this review did not issue or test any signed URL for a real player document or media asset.

**Assessment — not applied:** implement a narrowly scoped server-side review endpoint (for example, an authenticated Edge Function) that verifies the canonical active platform-owner identity, calls the restricted review RPCs using server credentials, and returns only a very short-lived signed URL for the exact pending object after checking the associated pending record. Keep service-role credentials server-side, preserve private buckets and folder ownership, and add tests for ordinary player, guardian, active platform owner, legacy role, and anon. Avoid exposing raw storage paths or broad bucket access in the browser. No secrets, signed URLs, files, database objects, Storage settings/policies, application code, deployment, or PR state were changed.


### Guardian / player verification-document access — read-only audit (2026-12-26)

Reviewed the live guardian permission helper, document-table RLS, Storage policies for the private verification bucket, related guardian RPCs, and the checked application source.

- `private.guardian_has_player_permission(player, guardian, permission)` requires an active guardian link and the requested permission flag. Before the player reaches 18, the configured permission flag is sufficient. From the 18th birthday onward, the same permission flag is accepted only while `adult_delegation_granted_at` is set and `adult_delegation_revoked_at` is null.
- The helper recognizes only `assist_registration`, `view_progress`, and `receive_notifications`; unknown permission names return false.
- The live `player_documents` SELECT policy allows the player themself or a legacy `account_roles` owner/admin. It does **not** include a guardian permission predicate. The INSERT policy is self-only and pending-only. No guardian document-read or document-write RPC was found in the inspected function definitions.
- The private `liorven-player-verification` bucket has a player-folder SELECT policy and a separate legacy owner/admin SELECT policy. Its upload policy is restricted to the caller's own folder while their own registration is incomplete or rejected. No guardian-link permission is included in these Storage policies.
- The guardian RPCs found in the database are limited to profile summary, player progress, and registration-detail assistance. Their permission checks use `view_progress` or `assist_registration`; they do not return document metadata, storage paths, or file contents.
- In the checked `main.jsx`, the player registration component reads `player_documents` only with `player_user_id = user.id`, uploads only under the signed-in player's own folder, and does not create a signed URL for this verification bucket. No guardian-specific document listing or document-preview call was found in this file.
- No live guardian session or Storage object request was executed; this is a definition, policy, and source-code audit only.

**Assessment:** the current implementation does not give guardians access to a player's identity-verification documents, even when they have `assist_registration` or `view_progress`. This is a restrictive denial rather than a demonstrated privacy bypass: a guardian cannot use the reviewed table policy or bucket policy to read the player's document. The player can read their own metadata and own-folder objects; legacy owner/admin access remains separate and should not be confused with the canonical active platform-owner model already flagged above.

**Product/security decision required before any change:** decide whether a guardian should be allowed to view a minor's submitted verification document, and if so whether that requires `assist_registration`, `view_progress`, or a distinct explicit permission. Adult access must additionally require active adult delegation and stop immediately when revoked. Do not simply add guardian access to the table or Storage policy: metadata and object access must be granted together through a narrowly scoped, tested path, and must not expose documents for unrelated players. No database, Storage, application, permission, deployment, or PR changes were made.


### Canonical platform-owner vs legacy owner/admin authorization — read-only audit (2026-12-26)

Compared the canonical platform-owner helper with the legacy authorization checks used by player-document and media moderation, including function EXECUTE grants and the current role rows.

- Canonical owner identity is defined by `private.is_platform_owner()`: an active `organization_members` row with role `platform_owner` in an active organization.
- The six reviewed moderation functions (`get_player_review_queue`, `review_player_document`, `review_player_registration`, `list_pending_media`, `get_pending_media_preview_source`, and `review_media_asset`) do **not** call that helper. Each instead authorizes by checking `public.account_roles.role_code IN ('owner','admin')`.
- All six private functions currently grant EXECUTE to `authenticated` (not `anon`). Their internal legacy-role check is therefore the effective authorization barrier; the private schema alone does not prevent an authenticated caller from invoking them where schema/function access is available.
- The `player_documents` SELECT policy and the verification-bucket owner/admin SELECT policy also use the same legacy `account_roles` test rather than the canonical active platform-owner helper.
- Current live `account_roles` contains one `player` row and no `owner` or `admin` rows. Therefore this audit did **not** find a presently provisioned legacy owner/admin account able to use those paths. It also means a canonical platform owner without a legacy role would currently be denied by these moderation paths.
- The result is an authorization-model mismatch, not evidence of an active unauthorized read today: if a legacy `owner` or `admin` role is later assigned to an account that is not an active canonical platform owner, the legacy checks would authorize that account for these moderation functions and related document reads. Conversely, a legitimate canonical owner may be blocked unless separately given a legacy role.
- The reviewed `organization_members` SELECT policy is self-only, and the `organizations` SELECT policy requires active membership; no broad direct read policy was observed there.

**Priority finding:** unify these sensitive authorization paths around the canonical active platform-owner identity before provisioning any owner/admin role or exposing review tooling. At minimum, the review queue, document review, registration review, media queue, media preview, media review, document metadata SELECT, and private verification-object SELECT must use one consistent canonical authorization rule. Keep EXECUTE restricted to the intended authenticated server-mediated path where feasible; do not rely on a legacy role string as proof of current platform ownership.

**Not changed / not runtime-tested:** no role rows, grants, functions, policies, Storage objects, application code, deployment, or PR state were changed. This was a read-only catalog and source review; no impersonation/session test was run.


### Frontend-to-server review-path and deployed Edge Function audit — read-only (2026-12-26)

Reviewed the current `main.jsx` at blob `8b354fd5cce9f75fb9d25e37979007889f24b41b`, current database function definitions/ACLs and RLS policies, the deployed Edge Function inventory, and the source of the two document/media-related Edge Functions.

- The checked `main.jsx` contains no reference to `liorven-player-document`, `liorven-media-preview`, `supabase.functions.invoke`, or any of the six player/media review RPC names. It also contains no direct owner-facing player-document or media moderation queue that calls those RPCs. Its player registration screen reads only the signed-in player's own `player_documents` metadata and uploads to that player's own verification folder.
- The live project currently lists three active Edge Functions: `liorven-player-document` (version 2, JWT verification enabled), `liorven-media-preview` (version 2, JWT verification enabled), and `liorven-push-send` (version 1, JWT verification disabled). Only the first two were in scope for this review.
- `liorven-player-document` validates the bearer token with `auth.getUser`, reads the requested document row through the caller's user-scoped client, checks that the storage path starts with that row's player user ID and restricts MIME types to PDF/JPEG/PNG, then streams the file using a server-side service-role client. It does not itself grant access to arbitrary document IDs: access depends on the `player_documents` SELECT RLS policy. That policy currently permits the player themself or a legacy `account_roles` owner/admin. Consequently, the same legacy-role drift remains: a future legacy admin can read across players, while a canonical platform owner without that legacy role is denied. No frontend call to this function was found.
- `liorven-media-preview` validates the bearer token, then calls `get_pending_media_preview_source` with the caller's authenticated client. The private RPC restricts the requested item to pending media and authorizes using the same legacy `account_roles` owner/admin predicate. The function then signs that exact returned storage path for 90 seconds with a server-side service-role client. This is narrower than returning a general bucket listing, but it inherits the legacy authorization mismatch. No frontend call to this function was found.
- The media-preview Edge Function's JSON response does not set `Cache-Control: no-store`, unlike the player-document streaming response. Because the JSON contains a short-lived bearer signed URL, explicitly setting `Cache-Control: private, no-store` is a prudent hardening step. This is a response-cache hygiene recommendation, not evidence that a cache leak occurred.
- Both scoped Edge Functions use wildcard CORS origin while requiring a valid bearer token and validating the caller; wildcard CORS alone is not an authorization bypass. The player-document endpoint also emits `Cache-Control: no-store`, `nosniff`, a restrictive CSP, and `no-referrer`.
- The deployed Edge Function source is not present under `supabase/functions` in the checked development branch; the repository's `supabase` directory currently contains only `supabase/tests`. This creates a source-of-truth/reproducibility gap: the deployed versions cannot be reviewed or reproduced from this branch's tracked function source as currently laid out.
- Database inspection reconfirmed that the public wrappers for the six review functions grant EXECUTE only to `service_role` (and postgres), while the private SECURITY DEFINER implementations grant EXECUTE to `authenticated` and perform the legacy owner/admin check internally. The private schema is usable by authenticated callers, so the private implementations remain a callable surface; the public wrappers are not a browser-callable substitute.
- The current frontend's lack of call sites means the two deployed Edge Functions do not currently close the missing owner review UI workflow in this checked branch. The document endpoint can serve the owner/player-visible document row according to RLS, and the media endpoint can preview pending media for a legacy owner/admin, but neither exposes the six review/decision operations.

**Assessment / next actions — not applied:** (1) make the canonical active platform-owner check consistent across document metadata RLS, verification-object access, the six private review RPCs, and the media preview path; (2) keep the public wrappers service-role-only and ensure any browser-to-server flow is narrowly authenticated; (3) add `Cache-Control: private, no-store` to media-preview responses; (4) bring the deployed Edge Function sources and configuration into version control with reproducible deployment instructions; and (5) implement the owner review queue/decision UI only after the authorization model is unified. Add isolated role-matrix tests before any production change.

**Not changed / not runtime-tested:** no Edge Function was invoked against a real document or media object; no signed URL was generated; no JWT role impersonation, file download, RLS bypass, CORS browser test, or cache behavior test was performed. No database objects, grants, policies, Storage objects/settings, Edge Functions, application code, deployment, or PR state were changed. All database inspection was read-only.


### Broader administrative authorization audit — read-only (2026-12-26)

Expanded the function catalog review beyond player/media moderation. Compared function bodies, SECURITY DEFINER status, EXECUTE ACLs, public wrappers, and the player birth-date trigger. The findings below are catalog/source findings; no function was invoked as an impersonated user.

**Additional legacy-role authorization surfaces (all private SECURITY DEFINER functions with EXECUTE for authenticated):**
- Mix subscription administration: `activate_mix_subscription`, `get_mix_subscription_admin_summary`, `get_mix_wallet_reconciliation`, `list_pending_mix_subscriptions`, and `reject_mix_subscription` authorize using `account_roles.role_code IN ('owner','admin')`.
- Audit-log access: `private.read_audit_events` uses the same legacy owner/admin check. The public wrapper `public.read_audit_events` is restricted to service_role/postgres, but the private implementation itself grants EXECUTE to authenticated and remains the sensitive callable surface.
- `private.get_player_review_queue`, `private.list_pending_media`, `private.get_pending_media_preview_source`, `private.review_player_document`, `private.review_player_registration`, and `private.review_media_asset` remain the previously documented legacy owner/admin set.
- These private functions are SECURITY DEFINER, grant EXECUTE to authenticated, and deny anon. Their public wrappers for subscription activation/list/rejection, wallet reconciliation, audit reads, and player/media review are service_role-only. The public wrapper restriction does not remove the separate authenticated EXECUTE grant on the private implementation.
- Two package-related functions, `private.grant_call_package` and `private.search_call_package_users`, use the legacy `account_roles.role_code='platform_owner'` check rather than `private.is_platform_owner()`. Their public wrappers currently grant EXECUTE to authenticated, and their private SECURITY DEFINER implementations also grant EXECUTE to authenticated. These are not equivalent to the canonical active organization-membership check.
- A BEFORE UPDATE trigger on `player_records`, `private.guard_player_birth_date_change()`, also treats legacy `account_roles.owner/admin` as administrative authority when deciding whether a birth date may be changed. It is a trigger function (not directly executable by authenticated), so its risk is through the table update path and the trigger's legacy authorization predicate.

**Positive controls observed:**
- Current platform-admin overview/management, page-application queue/review, and organization status functions checked in this pass call `private.is_platform_owner()`. Their public functions grant EXECUTE to authenticated but enforce the canonical active platform-owner predicate inside the SECURITY DEFINER body.
- The public wrappers for private audit and player/media review RPCs remain service_role-only; no anon EXECUTE was observed for the reviewed set.
- The current `account_roles` state was previously inspected and contains one player role only, with no legacy owner/admin row. This reduces evidence of an active current account using the old role path, but does not eliminate the future privilege drift if such rows are provisioned.

**Priority:** treat the old role checks as one cross-cutting authorization migration, not isolated fixes. Inventory and replace legacy authorization in mix subscription administration, wallet reconciliation, audit reads, player/media review, package grants/search, document metadata/storage policies, and the birth-date correction trigger with the canonical active platform-owner rule where platform ownership is intended. For any intentionally separate operational role, define a distinct explicit permission model rather than reusing legacy `owner/admin` strings. Keep private SECURITY DEFINER functions narrowly executable and retain service-role-only wrappers where server mediation is intended.

**Not changed / not runtime-tested:** no SQL mutations, grants, policies, role rows, trigger changes, table updates, Edge Function changes, app changes, deployment, or PR changes were made. No package activation/grant, wallet reconciliation, audit read, player DOB update, or role-impersonation test was run. Inspection was read-only.


### Direct-table RLS and write-grant audit — read-only (2026-12-26)

Reviewed all current UPDATE/DELETE/ALL policies in the public schema, then focused on `players`, `academies`, `coaches`, `player_records`, and `media_assets`. Also inspected the organization authorization helpers and relevant table/column grants.

**Positive controls:**
- Organization-scoped writes on players, academies, coaches, branches, teams, matches, attendance, lineups, and tournaments use `private.has_organization_access(organization_id, true)` in both UPDATE `USING` and `WITH CHECK` where applicable. The helper requires the caller's active membership in the same active organization and a write-capable role (`platform_owner` or `org_admin`). It does not trust client-supplied role metadata.
- `players_admin_insert` delegates to `private.can_register_players`, which checks active organization membership and explicitly enumerated club/academy roles, with branch-to-academy matching for branch registrations.
- `player_records_update_self` restricts the existing row to the caller and a registration status of incomplete/rejected; the new row must remain owned by the caller and have status incomplete/rejected/submitted. Column-level UPDATE grants are limited to the player's editable profile fields, contact phone, and registration_status; review metadata such as reviewed_by/reviewed_at, verified_at, submitted_at, and rejection_reason is not UPDATE-granted. This supports a self-service submit transition without granting direct review approval.
- `media_assets_insert_own_pending` requires caller ownership, pending status, and null review metadata. Authenticated has INSERT/SELECT but no table UPDATE grant, so the legacy UPDATE policy is not directly usable as a table update by authenticated clients under the observed grants.

**Findings requiring hardening:**
- `media_assets_select_owner_or_platform_admin` and `media_assets_update_platform_admin_only` still authorize platform-wide access through legacy `account_roles.owner/admin`, not canonical `private.is_platform_owner()`. The UPDATE policy currently has no authenticated table UPDATE grant, but the SELECT policy is active and can expose all media metadata to a future legacy owner/admin account. This aligns with the previously documented media review RPC and preview mismatch.
- `players`, `academies`, and `coaches` have broad table-level ACLs granting `anon` and `authenticated` INSERT/UPDATE/DELETE (and related privileges). RLS is enabled on all three; however, the inspected policies are scoped to `authenticated` and there are no anon write policies in the policy inventory. Thus this catalog review does **not** establish a working anonymous write bypass. The grants are nevertheless unnecessarily broad and should be reduced to least privilege, especially because they include UPDATE/DELETE and anon column-level grants across fields such as `user_id`, `organization_id`, `status`, and player identity/profile fields. Keep only the exact operations required by the real client workflows.
- RLS is enabled but not FORCE-enabled on the reviewed tables. This is not itself a client bypass for ordinary Supabase roles; table owners and bypass-RLS service roles have distinct behavior. Preserve this distinction when reviewing privileged server-side paths.

**No direct-table admin-write bypass established in this pass:** organization-admin policies consistently check active organization membership; player self-service fields are column-restricted; and no anon policy was found on the three broadly granted organization tables. The broad anon/authenticated grants are a least-privilege defect, not proof that anonymous requests currently pass RLS.

**Recommended remediation order — not applied:** (1) replace the media metadata SELECT legacy role predicate with canonical active platform-owner authorization; (2) revoke broad anon INSERT/UPDATE/DELETE grants on players/academies/coaches and regrant only the exact required privileges to authenticated; (3) review whether authenticated needs table-level DELETE on those organization entities or whether deletion should be server-mediated; (4) add a role/policy/grant regression matrix for anon, ordinary player, coach/staff, org_admin, canonical platform_owner, and legacy owner/admin.

**Not changed / not runtime-tested:** no table grants, column grants, RLS policies, functions, role rows, or data were modified. No anonymous or authenticated DML requests were executed; no RLS impersonation tests were run. All inspection was read-only.


### Read-path, exposed views, and sensitive profile-data audit — read-only (2026-12-26)

**Exposed views:**
- The only view found in the `public` schema is `guardian_links_effective`.
- It is configured with `security_invoker=true`, owned by postgres, and grants SELECT to authenticated and service_role only; anon has no view grant.
- Its projection includes guardian/player user IDs, relationship label, effective status, three permission flags, request/review timestamps and reviewer ID, and adult-delegation timestamps. It does not project document paths, phone numbers, or health records.
- The view joins `guardian_links` to `player_records`. The underlying `guardian_links_select_participants` policy permits either participant, but `player_records_select_self` only permits the player to read their own record. Because this view uses invoker security, a guardian cannot currently see the joined view row unless separately authorized to read the player's player_records row. This appears to be a restrictive functionality gap, not a data exposure. Do not broaden player_records RLS merely to make the view work; use a narrowly scoped RPC/projection if guardian visibility is required.
- No other public views or materialized views were returned by the catalog inventory.

**Sensitive table read policies:**
- `player_records` SELECT is self-only. Guardian links do not automatically grant access to player_records or verification documents.
- `player_documents` SELECT remains self or legacy `account_roles.owner/admin`; this is a latent authorization mismatch already documented. Current account_roles inventory previously showed no such legacy owner/admin row.
- `media_assets` SELECT remains owner or legacy `account_roles.owner/admin`; same canonical-owner mismatch.
- `guardian_links` SELECT is limited to either participant; INSERT is guardian-self and pending-only with all permission flags false and review metadata null.
- `platform_support_public_posts` has an owner-only ALL policy through canonical `private.is_platform_owner()`. The previously identified default-published moderation workflow issue remains separate and unresolved.
- No public-schema table with anon/authenticated SELECT grants was found while RLS was disabled.
- No SELECT policy with an unconditional `true` predicate was found. The catalog matcher returned organization invitation admin-read (which calls the organization access helper) and active-sports read; neither is an unconditional public read.

**Assessment:** No broad public view bypass or RLS-disabled readable public table was identified in this pass. The principal sensitive-read risks remain the legacy owner/admin predicates on player document and media metadata tables. The guardian effective view is correctly invoker-scoped, but its join means guardian read behavior is narrower than its participant policy may suggest.

**Not changed / not runtime-tested:** no view, grant, policy, table, RPC, user data, or application code was changed. No guardian/player impersonation, REST request, or actual record disclosure test was performed; conclusions are based on catalog definitions and policy inspection.


## Authentication, sessions, and account-switching audit — read-only (2026-12-26)

**Scope and limits:** inspected the development-branch `main.jsx`, relevant database function definitions/catalog metadata, aggregate session metadata only, and the three active Edge Function sources. No user identifiers, emails, access tokens, refresh tokens, IP addresses, or device strings were extracted. Auth dashboard configuration (JWT lifetime, refresh-token reuse interval/rotation settings, password policy/leaked-password protection, and global MFA enforcement) was not exposed by the available read-only project metadata/tools, so these settings remain unverified rather than assumed safe.

**Database session controls:**
- The project currently reports 10 rows in `auth.sessions`, 2 distinct users, and no rows with an expired `not_after` timestamp at audit time. This is an aggregate snapshot only; it does not establish which users or devices are legitimate.
- `private.current_session_is_active()` checks that `auth.uid()` and JWT `session_id` exist and that the matching `auth.sessions` row belongs to the same user and is not past `not_after`. Its public wrapper is `public.current_session_is_active()`.
- Catalog inspection found only that public wrapper calling the private helper; no table RLS policy or other public/private function body currently references the helper. Therefore this session-validity check exists but is not currently demonstrated as a global authorization gate.
- `private.list_my_sessions()` returns only the caller's session rows, including timestamps, AAL, a bounded device label, and whether each row matches the current JWT session. Its public wrapper exists. The frontend does not call `list_my_sessions` or `current_session_is_active`; the security page shows a static “this device / active” row rather than actual session inventory.
- Sensitive RPCs inspected in earlier passes commonly authorize from `auth.uid()`, role/membership or guardian delegation at request time. This pass did not establish a uniform session-helper check across those RPCs. Session revocation should invalidate the JWT session when the server checks session identity, but do not assume every legacy function or already-rendered UI state immediately re-evaluates its authorization.

**Frontend authentication and account state (`main.jsx`, SHA `8b354fd5cce9f75fb9d25e37979007889f24b41b`):**
- Startup restores a session with `supabase.auth.getSession()`, then subscribes to `onAuthStateChange` and updates the root session state for subsequent auth events. The subscription is removed on unmount.
- No explicit startup `getUser()` validation is performed in this root gate. `getSession()` restores locally held session state; server-side protected operations must continue validating the bearer token and authorization.
- Workspace membership is loaded after the user enters `WorkspaceGate`. The component does not subscribe to organization-membership or guardian-delegation changes. A revoked membership/delegation may therefore leave stale navigation or cached UI visible until reload/state refresh, even though properly guarded server RPCs should reject later requests. This is a UI freshness concern, not proof of server-side access after revocation.
- No explicit account-switching flow or dedicated session-switch routine was found in the inspected root auth gate. Sign-out is exposed and the root listener should clear the authenticated session when Supabase emits the sign-out event.
- The account security screen supports TOTP enrollment/challenge and `signOut({scope:"others"})`. MFA is explicitly described in the UI as optional; enforcement for sensitive roles is not established. The session screen does not display actual device/session rows and has no explicit “revoke selected session” control.

**Edge Function session handling:**
- `liorven-player-document` and `liorven-media-preview` both require platform JWT verification and independently call `auth.getUser(token)` before continuing. Both then use the caller's JWT-scoped client for the row/RPC authorization check before using service credentials for the storage operation. The player-document response uses `private, no-store`; the media-preview JSON response still lacks an explicit `Cache-Control: private, no-store` header. Both functions validate the current bearer token but neither explicitly compares JWT `session_id` with `auth.sessions` in its source.
- `liorven-push-send` has platform JWT verification disabled, but it uses a server-held hook secret fetched from a restricted runtime-config RPC and constant-time comparison before sending. It is a secret-authenticated server hook, not a user-session endpoint. Its hook-secret rotation, caller allowlisting/rate limiting, and runtime abuse resistance were not tested; never expose or log that secret.
- Edge Function source was inspected only; no invocation, forged-token test, revocation test, or notification delivery was performed.

**Priority findings / follow-up:**
1. High: the database session-validity helper is not wired into any observed RLS policy or sensitive authorization path. Decide whether session-row revocation must be a platform-wide invariant, then apply it consistently to sensitive server-side paths; do not rely on a UI gate.
2. Medium: frontend workspace state can remain stale after role, organization membership, or guardian delegation changes. Refresh authorization-derived workspace state on relevant events/focus and fail closed on server errors; server-side permission checks remain authoritative.
3. Medium: the security page's “active device” row is static and does not use the existing `list_my_sessions` RPC. The advertised session center is therefore not a true session inventory yet.
4. Medium: MFA enrollment is available but optional. Auth dashboard policy and sensitive-role MFA requirements could not be verified with available project metadata.
5. Low/medium: add `Cache-Control: private, no-store` to media-preview responses; keep the 90-second signed URL short-lived and avoid logging it.

**Not changed / not runtime-tested:** no Auth settings, users, sessions, factors, grants, functions, policies, Edge Functions, application code, secrets, database rows, deployments, or PR state were modified. No login, account switch, sign-out, session revocation, guardian revocation, role change, token replay, impersonation, or protected-file request was executed.


## Messaging, notifications, calls, and voicemail authorization audit — read-only (2026-12-26)

**Scope:** reviewed the development-branch `main.jsx`, live public table inventory, RLS policies, grants, relevant function bodies/triggers, and voicemail Storage bucket policies. No message content, push endpoints, device labels, personal identifiers, Vault secrets, or user records were queried.

**High-priority implementation mismatch — social communication UI vs live schema:**
- The current `main.jsx` communication center reads/writes `social_contact_requests`, `social_conversations`, `social_voice_calls`, `social_voicemails`, and `social_messages`, and uploads voice files to `liorven-social-voice`.
- None of those `social_*` tables or that bucket exists in the live project inventory. The live project instead has the normalized `conversations`, `conversation_participants`, `messages`, `message_receipts`, `call_sessions`, `call_voicemails`, and `liorven-call-voicemail`.
- Consequently, the currently checked-in social communication center is not wired to the live database/storage schema. Its message, call-history, and voicemail requests will fail against this project until a matching migration/schema and bucket are deliberately prepared in a separate test environment. Do not create the missing live resources as part of this audit.
- The existing `call_voicemails` table grants authenticated users SELECT only (no authenticated INSERT/UPDATE table grant), while its RLS policies describe participant read and recipient update. The actual frontend voicemail insert/update path targets the absent `social_voicemails` table instead. The existing private bucket `liorven-call-voicemail` has participant-read and owner-folder upload/delete policies tied to `call_voicemails`, but the current UI uses a different bucket name.

**Existing normalized messaging protections:**
- RLS is enabled on conversations, participants, messages, receipts, and notifications.
- Conversation/message SELECT requires active conversation membership; message INSERT requires sender identity to equal `auth.uid()` and active membership. Participant leave is one-way: identity/join time are immutable and a departed participant cannot reactivate that membership.
- Message INSERT trigger creates receipts and `new_message` notifications only for the other participants whose `left_at` is null at insert time. This avoids notifying former participants for new messages.
- Receipt SELECT is limited to sender or recipient; receipt UPDATE is recipient-only and requires active conversation membership. Read/delivery transitions are monotonic.
- Notifications SELECT is scoped to `user_id = auth.uid()` and, when a player association is present, requires the matching player or guardian `receive_notifications` permission. UPDATE is own-row only; authenticated has SELECT/UPDATE but no direct INSERT grant in the inspected ACL inventory.
- These policies are positive controls from static inspection, not proof of end-to-end runtime behavior.

**Call consent / revocation gap — high priority:**
- `private.create_call_session` checks that the caller is an active conversation participant, that the conversation has exactly two active participants, and that both accounts pass `private.user_call_permission` before creating a ringing call.
- For a minor player, `user_call_permission` accepts any active guardian link with `can_make_calls = true`. For a recorded adult date of birth, it returns true based on age; `set_player_call_consent` refuses guardian changes when a recorded DOB establishes adulthood.
- However, `private.respond_call` only checks that the caller of the RPC is the callee and the call is still `ringing`. It does not re-check active conversation membership or current guardian call consent. `private.can_access_call_topic` checks only call status and whether the authenticated user is one of the two call participants. Therefore, a call that was created while permission existed can still be accepted after the player leaves the conversation or the guardian revokes call consent, unless another unreviewed signalling layer blocks it.
- No inspected trigger cancels or rejects pending/accepted calls when guardian call consent is revoked or participant membership ends. Recheck consent and membership when accepting, and define explicit termination behavior for already-active calls on revocation/leave.
- The bespoke call permission helper is separate from `private.guardian_has_player_permission` and its adult-delegation rules. Keep those models aligned, especially for missing or conflicting birth-date records; do not assume guardian delegation is automatically applied to calls.

**Push delivery / device binding:**
- `push_subscriptions` has RLS enabled and own-user SELECT/INSERT/UPDATE/DELETE policies. Endpoint has a unique constraint.
- The frontend checks a subscription endpoint under the current account. If the endpoint is already registered to another account, RLS hides that row and the attempted duplicate insert/update fails closed with a “registered to another account” message. This is preferable to silently reassigning it.
- Normal application sign-out does not invoke the push-disable flow or remove the device's subscription row. Therefore an old account's subscription can remain registered after account sign-out/switch. The push payload is currently generic and does not include message content, but old-account notifications may still be delivered to that browser/device. Add an explicit, authenticated endpoint-unregister/rebind lifecycle on logout/account switch and ensure a new account cannot inherit the old account's endpoint.
- `liorven-push-send` has platform JWT verification disabled and authenticates only with a server-held hook secret. The database notification trigger sends that secret in a server-to-server request. The Edge Function validates the secret, but it trusts the supplied `user_id` and `notification_id` without verifying that the notification row exists and belongs to that user. Add that binding check before sending, plus replay/rate controls and careful secret rotation. The secret itself was not read or logged.
- The push sender queries up to 20 subscriptions for the supplied user and sends a generic notification. Expired endpoints (404/410) are deleted. No push was sent during this audit.

**Additional notes:**
- `private.can_access_call_topic(text)` has EXECUTE granted to PUBLIC in the private schema. It only returns a boolean for a topic associated with an active call and the caller's participation, but the broad grant should be narrowed to the intended signalling role/path and verified against private-schema exposure settings.
- The current UI's `sendMessage` and voicemail functions rely on client-side checks for selected conversation/call ownership; the absent `social_*` schema prevents validating their server-side enforcement in this project. Do not treat frontend guards as authorization.
- No actual call signalling provider/session token was inspected or exercised.

**Recommended order:** (1) resolve the schema mismatch in an isolated DEMO branch/environment; (2) make call acceptance and ongoing-call termination re-check membership/guardian consent; (3) bind push payload notification ID to the target user and add abuse controls; (4) implement safe device subscription cleanup/rebind on logout/account switch; (5) narrow the call-topic function grant and test participant/guardian/revocation cases.

**Not changed / not runtime-tested:** no SQL mutations, migrations, grants, policies, functions, triggers, storage objects, push subscriptions, Vault secrets, user records, messages, notifications, app files, Edge Functions, deployments, or PR state were changed. No account switch, logout, push delivery, message send/read, call start/accept, guardian revocation, participant leave, voicemail upload, or signed URL request was executed.
