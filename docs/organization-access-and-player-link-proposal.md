> **Authoritative product decision — 2026-12-26 (supersedes conflicting restrictions below):** Players may enter and maintain their own club and academy registrations freely; LIORVEN must not impose a platform-side one-club limit, block multiple club registrations, or require owner approval for a player's self-declared affiliations. The player and, for a minor, the parent/guardian accept responsibility for the accuracy and authorization of information they enter. LIORVEN's official responsibility is the separate **verified-only LIORVEN Football Passport**: only information and documents actually reviewed and verified by LIORVEN are marked verified. A club asking about a player gets no automatic access; the platform owner may privately send the player's verified Football Passport in response, subject to applicable player/guardian authorization and privacy rules. User-entered affiliations or claims are not LIORVEN-verified facts.

# LIORVEN Organization Access & Existing-Player Link — Implementation Proposal

Status: proposal only. Prepared from a read-only Supabase metadata audit on 2026-12-26. No SQL in this document has been applied or tested against the live project.

## 1. Scope

This proposal covers the shared Clubs and Academies experience:
- Public organization directory and official profile projection.
- Team roster access for authorized staff.
- Guardian access to their own child.
- Existing-player detection and owner-approved organization linking/transfer.
- Narrow, auditable server-side access contracts.

It does not implement the UI, public endpoints, migrations, RLS changes, or production activation.

## 2. Existing schema to reuse

Confirmed structures:
- `organizations`: organization identity; `organization_type` supports `club` and `academy`; status supports `active`, `suspended`, `archived`.
- `academies`: academy child row with `organization_id`, name, city, status.
- `branches`: academy branch, with composite same-organization relationship.
- `teams`: organization-scoped teams with optional branch, age_group, sport.
- `players`: organization-specific roster row; optional `user_id`; not the canonical LIORVEN player identity.
- `player_records`: canonical player account record keyed by `user_id`.
- `team_memberships`: team-to-organization-player relationship, with joined/left dates.
- `player_affiliations`: canonical player user to club/academy organization relationship, optional academy/branch/team and optional local `players.id`; active/ended history.
- `organization_members` and `academy_memberships`: existing organization/academy membership roles.
- `guardian_links`: existing guardian-to-player relationship and permission flags.
- `attendance_sessions` and `attendance_records`: existing organization/team attendance structures.

Do not create replacement organization, academy, team, player, or attendance tables unless a later audit proves an actual gap.

## 3. Important current authorization gaps

1. Raw SELECT policies currently allow broad active organization-member reads of `players`, `team_memberships`, `attendance_sessions`, and `attendance_records`. This does not satisfy the required public/minor privacy model or assigned-team coach scope.
2. Existing `private.can_register_players` permits a wider set of roles than the approved list (including general staff) and differs between club and academy paths. Do not reuse it unchanged for the new workflow.
3. `private.has_organization_access(id,false)` is organization-wide membership access, not team-assignment authorization.
4. Club president and head-coach labels are not represented as dedicated values in the current `organization_members.role` check. A title supplied by the client is not proof of authority.
5. `coaches` has no auth-user mapping; a coach profile ID alone cannot authorize a coach login.
6. `guardian_links` supports guardian permissions, but there is no purpose-specific media/image consent ledger in the inspected schema.
7. `player_affiliations` has existing entity-shape and history constraints. Link/transfer code must preserve them and must inspect existing indexes/triggers before migrations.
8. No public directory SELECT policy was found on organizations/academies. Do not solve this by granting public SELECT on raw tables.

## 4. Public read model

Expose a narrow public read model (a security-reviewed RPC or view with a safe wrapper) that returns only:
- Approved active organization ID (opaque public ID if needed), organization type, public name, city, approved logo, approved short description, verification state.
- Public team names/age-group labels only.
- Publicly approved news, fixtures, and trial announcements.

It must never return:
- Child roster names, player IDs, birth dates, phone/email, guardian details.
- Attendance, evaluations, private media paths, consent state, staff contact details, internal membership IDs.
- Pending/suspended organization data as a verified public entry.

Directory search:
- Search by normalized organization name and city.
- Paginate with a stable cursor/order; no artificial total cap, but never fetch all rows in one request.
- Apply server-side filtering and rate limits.
- A no-result or denied response must not disclose private organization/account existence.

## 5. Permission model

Use explicit, owner-controlled permission grants scoped to organization and, where applicable, team. Existing role membership is necessary but not sufficient.

Approved human role labels:
- Club president.
- Organization administrator.
- Technical director.
- General/head coach.
- Platform owner.

Mapping note:
- Until the database role model explicitly represents club president and general/head coach, map these labels through owner-approved permission grants; do not add arbitrary role strings to existing constrained columns.
- A coach receives roster access only for teams to which they have an active staff assignment.
- Staff without an explicit capability cannot add players or view child records merely because they are an active member.
- Platform owner approval and transfer operations must use a server-side owner check; never trust a client role flag.

Suggested capabilities:
- `organization.profile.manage`
- `organization.staff.manage`
- `organization.teams.manage`
- `organization.players.add_request`
- `team.roster.read`
- `team.attendance.read`
- `team.attendance.manage`
- `team.evaluations.read`
- `team.evaluations.manage`

Keep the capability set minimal. Assign only the permissions needed by each role. The owner controls all grants/revocations and every change is audited.

## 6. Coach/team assignment prerequisite

Before a coach can access a team:
- Create an owner-verified coach-account link (or equivalent safe mapping) because `coaches` currently lacks `user_id`.
- Create a team staff assignment with organization scope, team scope, coach profile, auth user, role, status, effective dates, and owner audit.
- Verify the coach account is active and the assignment is active on every server-side request.
- Revoke access immediately when the assignment or membership is suspended/ended.
- Never accept client-supplied `coach_id`, `team_id`, or `organization_id` as proof of access.

## 7. Existing-player detection and request flow

### Organization-side submission
The organization user submits the minimum identifying information needed for the owner to resolve a possible existing player. The server:
- Derives actor from `auth.uid()`.
- Derives organization scope from the authenticated membership/permission grant, not from a trusted client claim.
- Checks that the caller has the specific `organization.players.add_request` capability.
- Checks that the submitted team belongs to the same organization and, for an academy, the correct academy/branch.
- Does not create a duplicate `player_records` account or silently create a second player identity.
- Performs any candidate matching privately and returns only a neutral response such as: "This player may already be registered. Your request has been sent to LIORVEN management."
- Creates a pending owner-review request with an audit event. Candidate player user IDs and match evidence are visible only to the platform owner.

Do not use name-only matching as an automatic identity decision. Do not reveal whether an arbitrary phone number, email, or name belongs to an account.

### Owner review
The owner-only review screen resolves the candidate against the canonical `player_records.user_id`, checks the existing `player_affiliations`, checks any current club/academy relationship, and verifies required player/guardian authorization.

The owner may:
- Reject the request with a reason.
- Request clarification.
- Approve linking to the requesting organization.
- Approve a transfer from a previous organization.

### Atomic approval
Approval must run as one server-side transaction:
1. Confirm `private.is_platform_owner()` (or an equally strict owner authorization).
2. Lock the link request and relevant active affiliation rows.
3. Recheck organization status/type, candidate player, guardian/player authorization, and current affiliation.
4. Create/update the organization-local `players` row only if needed and only for that organization; never create a new auth account or duplicate `player_records`.
5. For a transfer, end the previous active `player_affiliations` row with `ended_at`; preserve it as history.
6. Insert the new active `player_affiliations` row using the correct entity shape:
   - Club: `entity_type='club'`, academy_id and branch_id null.
   - Academy: `entity_type='academy'`, academy_id set; branch optional and validated against the same organization.
7. Set the local player/team relationship using existing `players` and `team_memberships` only after same-organization checks.
8. Append an immutable request event recording owner, decision, source/destination organization, player, timestamp, and reason.
9. Commit only if all invariants pass.

The existing player account and canonical player record remain the same. This owner-approved flow applies only to an organization-requested institutional roster link/transfer; it must not rewrite, delete, or restrict the player's separate self-declared career-history entries. No silent institutional transfer, no duplicate player account, no direct organization-to-organization move.

Existing affiliation indexes must be understood before changing them. Do not add a global one-active-club index: the product owner has explicitly rejected platform-side restrictions on how many clubs or academies a player may self-enter. Existing per-organization duplicate protection may remain as a data-integrity safeguard against duplicate rows for the same player and same organization, but must not prevent distinct club or academy affiliations. The UI and passport must clearly distinguish self-declared affiliation from verified status.

## 8. Player declarations, verified Football Passport, and commercial rules

- Players may enter and maintain multiple club and academy affiliations freely; LIORVEN does not enforce a one-club limit or require owner approval for a player's self-entry.
- For minors, the parent/guardian participates in and accepts the registration declaration. The player and parent/guardian are responsible for the accuracy, rights, and authorization of information they submit.
- Self-entered profile details, club/academy affiliations, achievements, and claims remain declared information. They must not be labelled or implied as LIORVEN-verified.
- The LIORVEN Football Passport is the platform's separate verified record. Only data/documents actually checked and verified by LIORVEN may receive verified status; unverified fields remain clearly identified as unverified or pending.
- If a club asks about a player, it does not receive automatic access to the player's private record. The platform owner handles the request and may privately send the player's verified Football Passport, subject to applicable player/guardian authorization, purpose limitation, and privacy controls.
- Club and academy registration/subscription on LIORVEN is free. Revenue is from optional paid LIORVEN services the player chooses to request later.


## 9. Guardian and minor privacy

- Guardian access requires an active verified `guardian_links` row and the appropriate permission flag.
- A guardian can read only their linked child's allowed fields; never another child in the same team.
- Check the player's date of birth and adulthood status server-side. When the player reaches legal adulthood, guardian authority ends unless the adult player explicitly delegates access again, in line with LIORVEN's approved rule.
- Guardian permission to view progress does not automatically grant media publication consent.
- Add a separate purpose-specific consent ledger for profile image, team media, public publication, and AI processing. Each consent records subject, guardian/player actor, purpose, scope, state, timestamp, and withdrawal.
- Missing, expired, or withdrawn consent blocks the corresponding image/media use.
- No public child roster, child profile, attendance, evaluations, or private media.

## 10. RLS and RPC strategy

Do not grant broad raw-table access to solve UI requirements.

Preferred pattern:
- Public: execute only the safe public directory/profile RPC; no direct raw table grants.
- Organization users: execute narrow server-side functions that derive actor and scope, and return only allowed rows/columns.
- Coaches: execute team-scoped functions after active coach-account mapping and team assignment checks.
- Guardians: execute child-scoped functions after active guardian link and per-purpose permission checks.
- Owner: execute owner-only request review and affiliation approval functions.
- Revoke function execution from PUBLIC/anon by default; grant authenticated only where needed. Internal helper functions remain private.
- Use explicit `search_path`, fully qualified table names, transaction-safe checks, and careful SECURITY DEFINER ownership.
- Review all existing policies before changing them. The future migration must explicitly remove or narrow the current broad member-read policies on child roster and attendance tables, while preserving player-self and guardian-specific access.
- Do not use a UI-only visibility check as authorization.

## 11. Proposed logical records (not final SQL names)

- `organization_permission_grants`: owner-managed role/capability grants, organization and optional team scope, active/revoked status, grantor, timestamps.
- `coach_account_links`: owner-verified coach profile to auth user mapping, unique active link, audit history.
- `team_staff_assignments`: coach/user/team/organization assignment with role, effective dates, status.
- `organization_player_link_requests`: requester, organization, requested team/branch, minimal submitted identity evidence, owner-only matched player user ID, status, decision metadata.
- `organization_player_link_request_events`: append-only event ledger.
- `player_media_consents`: player/guardian, purpose, scope, state, evidence reference, created/withdrawn timestamps.
- Optional profile/news/fixture/trial tables only after checking whether existing platform tables already cover them.

Do not create these tables until a final migration plan has checked existing tables, indexes, triggers, constraints, grants, and RLS.

## 12. Required negative and acceptance tests

1. Anonymous user can read approved public organization card data only.
2. Anonymous user cannot query raw organizations, academies, players, affiliations, attendance, guardian links, or memberships.
3. Public team page reveals team names but no minor roster names.
4. Changing organization/team/player IDs cannot cross tenant boundaries.
5. Active organization member without an explicit capability cannot add players or read child records.
6. A staff member cannot add players merely by claiming a title.
7. A coach cannot read a team unless the owner-verified coach-account link and active team assignment both exist.
8. Revoked coach assignment removes access immediately.
9. Coach A cannot access Coach B's roster or attendance.
10. Guardian A can read only the child linked to Guardian A with active `can_view_progress`.
11. Guardian access expires at adulthood unless adult delegation is explicitly granted.
12. A guardian progress permission does not authorize public image use.
13. Missing or withdrawn purpose-specific media consent blocks the relevant image/media output.
14. Existing player detection returns neutral wording and does not disclose account existence or identifiers.
15. A pending link request cannot alter player affiliation or team membership.
16. A non-owner cannot approve or execute a transfer, even by calling the RPC directly.
17. Owner approval preserves the same canonical `player_records.user_id` and records any ended club affiliation as history.
18. A player can save more than one club-history entry, including multiple clubs, without a platform-side one-club restriction.
19. A player can save more than one academy-history entry and can record amateur teams alongside club and academy history.
20. Saving a history entry works even when the named club, academy, or amateur team is not registered on LIORVEN; the entry is labelled self-declared/unverified until independently checked.
21. A club transfer requires owner approval and preserves the previous club affiliation as ended history.
22. A club cannot create an academy-shaped affiliation or vice versa.
23. A team/branch from another organization is rejected.
24. Concurrent duplicate link requests cannot create duplicate active affiliations for the same academy or more than one active club affiliation.
25. Audit events cannot be updated, deleted, or truncated by ordinary users.
26. The same authorization tests pass for club and academy flows.

## 13. Delivery gates

1. Complete a final read-only review of indexes, triggers, grants, function ownership, and current player-affiliation rows/uniqueness behavior.
2. Confirm the approved role-to-capability matrix with actual existing role values.
3. Write migration SQL as a separate reviewable proposal; do not execute it on live Supabase.
4. Implement safe public projections and owner-only link-request RPCs on the development branch.
5. Replace broad roster/attendance read access only after the new scoped paths are ready and tested.
6. Run build, RLS tests under anon/authenticated role contexts, negative ID-tampering tests, and preview tests.
7. Keep PR draft; no production merge, live migration, or public activation without explicit user approval.

## 14. Explicit non-claims

This proposal is not a deployed security system. No migration, RLS change, RPC, storage policy, UI route, or production feature described here has been applied by writing this document.


## 15. Follow-up read-only audit: indexes, triggers, grants, and RLS flags (2026-12-26)

Only PostgreSQL catalog metadata was queried. No DDL, grant, policy, or data mutation was performed.

### Indexes and relationship invariants confirmed

- `player_records` has a primary key on `user_id`, confirming the canonical account key.
- `players` has a partial unique index on `(organization_id, user_id)` when user_id is not null, preventing duplicate local player rows for the same account within one organization.
- `player_affiliations` has:
  - A partial unique index on `(player_user_id, organization_id)` for active club affiliations.
  - A partial unique index on `(player_user_id, academy_id)` for active academy affiliations.
  - Supporting indexes by organization/status and player/status/joined_at.
- Consequence: current indexes permit multiple active academy affiliations across different academies, but they do not enforce the approved one-active-club rule globally across different clubs. The user's product decision now resolves the earlier ambiguity: one active club maximum, multiple simultaneous academies allowed. Add a partial unique index for active club affiliations only after checking and manually resolving any existing conflicting rows; do not impose global academy exclusivity.
- `team_memberships` has no unique index preventing duplicate active membership rows for the same player/team; a future migration should consider a partial unique active-membership index only after checking existing duplicate data and the intended rejoin/history behavior.
- Existing composite foreign keys enforce same-organization consistency for team/player/branch/attendance relationships. Preserve these; do not replace them with client-side checks.

### Triggers confirmed

- `guardian_links` has an audit trigger on insert/update/delete.
- `player_records` has registration-change auditing, birth-date and registration-transition guards, guardian update limits, notification, role assignment, and updated-at triggers.
- `players`, `teams`, `academies`, and `branches` have updated-at triggers.
- `attendance_records` derives/sets organization scope through a trigger.
- No trigger was found on `player_affiliations` in the inspected trigger list. The proposed owner-controlled link/transfer workflow therefore needs its own append-only event ledger and must not rely on an existing affiliation audit trigger.

### Table grants and RLS flags confirmed

- RLS is enabled on all inspected organization/player/attendance/guardian tables.
- `relforcerowsecurity` is false on all inspected tables; table owners can bypass RLS under PostgreSQL semantics.
- The catalog reports broad `anon` table privileges (including SELECT and DML privileges) on several organization/player/attendance tables such as academies, branches, teams, players, team_memberships, attendance_sessions, and attendance_records. RLS is enabled and no anon policies were found in the inspected policy list, so this catalog result alone does not prove anonymous data access. However, it is an unnecessary exposed privilege surface and should be reduced with explicit least-privilege grants in a separately reviewed migration.
- The same broad privilege entries appear for authenticated on some tables, while policies constrain rows. Prefer explicit grants limited to the required operations and narrow RPC contracts rather than relying on RLS as the only boundary.
- Do not enable FORCE ROW LEVEL SECURITY blindly: first inspect table ownership, SECURITY DEFINER functions, migrations, and service workflows to avoid breaking trusted backend operations.

### Required implementation adjustments

1. Add a reviewed grant-reduction step to the migration plan for anon and authenticated roles; preserve only explicitly required privileges.
2. Ensure public directory access is through a safe projection/RPC, not raw table grants.
3. Add immutable audit events for every owner-approved affiliation change; current triggers do not provide this for `player_affiliations`.
4. Add a duplicate-active-team-membership data check before deciding whether to add a unique index.
5. Do not add a global one-active-club constraint. Preserve only necessary per-player/per-organization duplicate-row integrity, while allowing distinct self-declared club and academy affiliations.
6. Review all SECURITY DEFINER function owners and grants before any RLS/privilege migration; this audit did not enumerate or certify every function execution grant.
