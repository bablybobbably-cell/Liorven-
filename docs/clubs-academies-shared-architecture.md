> **Authoritative product decision — 2026-12-26 (supersedes conflicting restrictions below):** Players may enter and maintain their own club and academy registrations freely; LIORVEN must not impose a platform-side one-club limit, block multiple club registrations, or require owner approval for a player's self-declared affiliations. The player and, for a minor, the parent/guardian accept responsibility for the accuracy and authorization of information they enter. LIORVEN's official responsibility is the separate **verified-only LIORVEN Football Passport**: only information and documents actually reviewed and verified by LIORVEN are marked verified. A club asking about a player gets no automatic access; the platform owner may privately send the player's verified Football Passport in response, subject to applicable player/guardian authorization and privacy rules. User-entered affiliations or claims are not LIORVEN-verified facts.

# LIORVEN Clubs & Academies — Shared Architecture

Status: design specification only. This document does not implement database changes, UI changes, storage policies, or production activation.

## 1. Goal

Build the Clubs directory and Academies directory together on one reusable organization experience. Both use the same navigation, team structure, privacy model, permissions, player-linking workflow, and quality gates. Differences are limited to organization identity, profile fields, and configurable labels/content. Organization subscription and platform registration are free for both clubs and academies. LIORVEN's optional paid revenue comes later from player-selected paid services; neither organization type is charged a platform subscription.

Football only. Keep the product focused; do not add fees, pitches, marketplaces, payroll, or unrelated modules.

## 2. Public entry points

- Clubs directory: search by club name and city; list all approved/subscribed clubs without an artificial result cap; show crest/logo, name, city, and verification state; provide a "Register your club" entry.
- Academies directory: same behavior and reusable components; provide "Register your academy".
- Search must be paginated/incremental for performance. "No limit" means no fixed product cap, not loading every record in one browser request.
- Only approved, active organizations appear as subscribed/verified directory entries. Pending, suspended, or unverified entities must not be presented as verified.

## 3. Official organization page

Shared page sections:
- Logo/crest, official name, city, approved profile summary.
- News, fixtures/results, and trial dates.
- Contact-the-management entry routed through platform-controlled contact permissions; do not expose private phone/email by default.
- Three football development sections:
  1. Football School
  2. Juniors / براعم
  3. Youth / ناشئين
- Section labels may be localized, but the underlying section identifiers remain stable.

## 4. Teams and squads

- Football School supports named groups such as Group A and Group B.
- Juniors and Youth support teams grouped by birth year.
- A team page can show its assigned coach and administrator, training schedule, fixtures, and an authorized roster.
- A roster entry may contain only the approved display fields: player name, position, shirt number, and profile image.
- A child's image is not shown unless the required guardian consent is valid, scoped to that use, and not withdrawn.
- Do not expose a minor's roster membership, profile, attendance, evaluations, private media, or personal details to public visitors.

## 5. Player profile access

The organization-linked player profile may contain:
- Basic player information.
- Attendance records.
- Evaluations.
- Images/media with explicit permissions.

Access policy:
- Public visitor: organization page and team names only. No minor roster or child profile.
- Assigned coach: only players in teams to which that coach has an active assignment, and only the fields required for coaching.
- Authorized organization management: organization players and records within its own organization scope, subject to role and purpose restrictions.
- Guardian: only the child/children for whom the guardian relationship is verified and active.
- Platform owner: platform administration and exceptional review according to platform permissions; access must be audited.
- A coach or organization member must never gain access by submitting an arbitrary player ID or organization ID from the client.

Attendance, evaluations, and private media are never public. A guardian view is limited to their linked child and does not grant access to other children or team records.

## 6. Who may add players

Permitted organization roles, after the owner has approved and assigned the role:
- Club president.
- Organization administrator.
- Technical director.
- Head coach / general coach.
- Platform owner acting in an authorized administrative capacity.

The permission is explicit and scoped. A title typed into a form is not authorization. Every add, edit, link request, approval, rejection, and transfer must record the actor, timestamp, organization, target player, and action.

Coaches may add players only if the owner-approved role grant explicitly includes that ability and the player is being added to the coach's authorized organization/team scope.

## 7. Existing LIORVEN player — link, do not duplicate

When an organization attempts to add a player:
1. The platform performs a privacy-preserving match against the canonical player record (player_records.user_id).
2. If a likely existing account is found, do not create a second player account or duplicate player record.
3. Show a neutral message that the player is already registered and that the organization must request owner assistance. Do not disclose private account details or reveal whether an arbitrary phone/email belongs to a user.
4. The organization submits a link/transfer request to the platform owner.
5. The owner verifies the request and the player's/guardian's relevant authorization, then explicitly approves or rejects it.
6. Only after approval does the platform add the relationship. The canonical player account and player history remain unchanged.
7. Preserve every prior relationship and append an immutable audit event. Never silently overwrite or end an unrelated affiliation.
8. Players may self-enter any club and academy affiliations they choose; LIORVEN does not impose a one-club restriction or block multiple affiliations. Such entries remain player/guardian-supplied claims and are not presented as verified by LIORVEN unless independently checked.
9. The player and, for a minor, the parent/guardian are responsible under the registration declaration for the accuracy and authorization of submitted information. LIORVEN records and displays verification only for information/documents it has actually reviewed. The verified Football Passport is separate from self-entered affiliation history.

Apply the same privacy, identity, and owner-review workflow to organization-requested institutional roster links for clubs and academies. This is separate from the player's personal football-history declarations: a player may independently save any number of club, academy, and amateur-team history entries, including unregistered entities, without owner approval. Do not create duplicate player accounts or canonical player records.

## 8. Organization registration and verification

- Club and academy registration share one workflow and reusable form engine.
- Organization profile is pending until owner review and approval.
- Verification badge is controlled by platform approval, never by a client-submitted boolean or uploaded logo.
- The owner may approve, reject, request clarification, suspend, or reactivate, with an audit trail.
- Public profile activation is separate from account creation and must not grant access to player data automatically.

## 9. Data architecture constraints

Reuse existing canonical structures where appropriate; do not create parallel player identities or casually repurpose existing tables.

Known existing structures from the prior read-only schema review:
- teams is organization-scoped and includes organization_id, name, branch_id, age_group, and sport_id.
- organization_members represents organization membership and includes organization_id, user_id, role, and status.
- coaches currently has no user_id or auth-account link.
- player_records.user_id is the canonical player-record key.

Before writing executable migrations, re-inspect the live schema and existing constraints. In particular:
- Do not assume the full organizations schema or its current type/approval fields.
- Do not treat organization_members.role alone as proof that a person may view all child data or add players.
- Coach profiles require an owner-verified account-to-coach mapping before coach-owned actions can be authorized.
- Keep club/academy organization membership separate from player identity.
- Keep one canonical player account while allowing the player to self-enter multiple club and academy affiliations; do not impose a platform-side club-count restriction. Distinguish self-declared affiliations from LIORVEN-verified information.
- Use organization-scoped foreign keys and server-derived actor IDs (auth.uid()); never trust client-supplied actor, player, coach, or organization IDs as authority.
- Use append-only audit events for sensitive membership/linking/transfer actions.
- Keep private media in private storage with narrowly scoped, short-lived access. Do not reuse photographer upload paths for organization/player assets without a separate policy review.

Potential logical entities (names are conceptual, not approved SQL table names):
- Organization profile and approval state.
- Organization role grants / scoped permissions.
- Section and team configuration.
- Team staff assignments.
- Team-to-canonical-player membership history.
- Organization news and fixtures/trial dates.
- Attendance and evaluation records.
- Guardian consent and media permissions.
- Player-link/transfer requests and append-only events.

Map these concepts to the actual existing schema before proposing migrations. Avoid duplicate tables if an existing table already safely represents the same concept.

## 10. Security and privacy requirements

- Deny by default. Enforce authorization server-side and with RLS; UI hiding is not security.
- Public endpoints return only public organization metadata and team names.
- No public child roster endpoints.
- Guardian relationships must be verified; never infer guardianship from matching names or phone numbers.
- Consent is purpose-specific (profile image, team media, public publication, processing) and revocable. One consent must not imply another.
- Consent withdrawal blocks future display/use and triggers review of already published material according to retention/legal requirements.
- Coaches only access assigned teams and authorized fields.
- Organization A must never read or mutate Organization B's teams, memberships, player links, attendance, evaluations, or media.
- Owner-only link/transfer approvals are server-side operations with audit events.
- Avoid leaking account existence through error text, search, timing, or public endpoints.
- Rate-limit organization registration, player-link requests, and sensitive lookup operations.
- Do not activate minor-facing legal/account flows until the platform's approved guardian and adulthood rules are implemented and reviewed.

## 11. Performance and professional quality

- Responsive mobile-first UI; preserve LIORVEN's approved navy-and-gold identity.
- Paginated search and roster retrieval; indexes must match real query patterns.
- Loading, empty, permission-denied, stale-data, and retry states must be designed.
- Use stable IDs and server-side filtering; do not fetch all players to filter in the browser.
- Avoid N+1 queries for team lists, staff, and permitted roster summaries.
- Keep organization pages accessible and localized using the platform's approved languages.
- No visual changes to already-approved Player or Coach pages as part of this work.

## 12. Acceptance and negative tests

1. A public visitor can search organizations by name/city and see approved organization cards.
2. Pending or suspended organizations do not appear as verified active entries.
3. Public organization pages show team names but no minor player names or profiles.
4. A public request for a minor roster or profile is denied server-side.
5. Coach A cannot access a player in a team not assigned to Coach A.
6. Organization A cannot access Organization B records by changing IDs in requests.
7. An unapproved member cannot add players by claiming to be president, administrator, technical director, or coach.
8. An explicitly authorized role can submit a player addition/link request only within its organization scope.
9. An existing LIORVEN player is detected without creating a duplicate account or player record.
10. The existing-account response does not disclose private account identifiers.
11. An organization cannot transfer a player directly; the request remains pending until owner approval.
12. Owner approval updates the organization relationship while preserving the canonical player account and historical link events.
13. A guardian can view only verified linked child records.
14. A guardian cannot view another child's attendance, evaluations, or media.
15. A missing or withdrawn image consent prevents the child's image from appearing in public roster/profile contexts.
16. Attendance and evaluations are inaccessible to public visitors.
17. A staff member whose role is revoked loses access on the next authorized request.
18. Audit events record sensitive changes and cannot be edited/deleted by ordinary users.
19. Large directories and rosters remain paginated and do not require loading all records at once.
20. The same tests pass for both club and academy organization types.

## 13. Delivery sequence

1. Read-only schema and policy re-audit for organizations, teams, memberships, player records, guardians, and media.
2. Finalize the mapping from this architecture to existing tables; identify only the missing pieces.
3. Prepare separate migration proposals and server-side RPC contracts; do not execute against live Supabase.
4. Implement shared organization directory/profile/team UI on the development branch, without changing approved Player/Coach pages.
5. Add role-scoped server-side access and owner-controlled player-link workflow.
6. Add guardian consent and private media access only after schema/policy verification.
7. Run build, automated tests, negative authorization tests, and preview verification.
8. Keep PR draft until reviewed; no production merge, deployment, paid service, or live database mutation without explicit approval.

## 14. Explicitly out of scope

- Basketball or other sports.
- Marketplace, payments, commissions, payroll, HR, pitch booking, or pitch pricing.
- Public child rosters or public child profiles.
- Duplicate player accounts or automatic transfers.
- Direct coach-to-player private contact exposure.
- Production activation before security and guardian-consent tests pass.


## 15. Read-only Supabase schema and RLS audit (2026-12-26)

Project inspected: Supabase project fclcbmcwiljtlbrmmfei. Only metadata/catalog SELECT queries were run; no rows, schema, policies, storage, or functions were changed.

### Existing structures confirmed

- organizations supports organization_type values global_platform, academy, and club; status values active, suspended, archived. It has name, slug, sport_focus, country_code, created_by, and created_at, but no public logo/city/description/verification fields in the inspected schema.
- academies is a child entity of organizations with name, city, and status. Academy branches are represented by branches and each branch is constrained to the same organization as its academy.
- teams already supports organization_id, name, branch_id, age_group, and sport_id.
- organization_members already has role/status membership. Relevant roles include org_admin, branch_manager, team_manager, technical_director, acting_manager, coach, staff, player, guardian, and platform_owner.
- academy_memberships is a separate academy-scoped membership table with academy_owner, org_admin, branch_manager, team_manager, technical_director, acting_manager, coach, and staff.
- players is an organization-scoped roster/person row with nullable user_id; it is not the canonical player identity.
- player_records has user_id as its primary key and remains the canonical LIORVEN player record.
- team_memberships links players to teams within an organization.
- player_affiliations links a canonical player user_id to an organization and optionally academy, branch, team, and a local players row. It stores entity_type (academy/club), status (active/ended), and source (self/admin/coach/technical_director/acting_manager).
- guardian_links exists with pending/active/rejected/revoked/expired states and granular flags; the current read policy is limited to the player and guardian participants.
- attendance_sessions and attendance_records already exist and are organization/team scoped.

### Existing RLS observations

- organizations has an authenticated member-only SELECT policy; no public directory SELECT policy was found.
- academies, branches, teams, coaches, attendance_sessions, attendance_records, matches, and tournaments have organization-member read policies; no public read policy was found for the directory/profile use case.
- players and team_memberships have organization-member read policies plus player-self read policies. This is broader than the requested child privacy model if every active organization member is treated alike.
- attendance records and sessions are readable by organization members through private.has_organization_access(..., false), so team/role-level restrictions are not yet reflected in these policies.
- organization_members is self-read only. academy_memberships is self-read only.
- player_affiliations is currently self-read only; the reviewed policy list did not show client INSERT/UPDATE policies for owner-controlled transfer operations.
- The existing private.can_register_players function currently authorizes active club organization members with roles including org_admin, branch_manager, team_manager, technical_director, acting_manager, coach, and staff; and active academy members with academy_owner, org_admin, branch_manager, team_manager, technical_director, acting_manager, coach, and staff (when a branch is supplied). Platform owner is also authorized. This does not exactly match the requested role list and should not be reused unchanged for the new user-facing add-player workflow.
- private.has_organization_access(..., true) allows platform_owner and org_admin for writes; the ordinary organization coach role is not a write administrator through that helper.
- No dedicated evaluation, organization news, fixture/trial-date, or purpose-specific guardian-media-consent tables were found in the table-name scan. Existing matches/tournaments are not a complete substitute for the requested public news and trial schedule.

### Implementation consequences

1. Do not create a second organizations or teams model. Reuse organizations.organization_type='club' for clubs and the existing academy child/branch model for academies, subject to a focused schema review.
2. Build the public directory through a narrowly scoped, read-only public projection/RPC or safe view after review; do not expose the raw organizations, players, memberships, attendance, or affiliation tables.
3. Do not use broad organization-member SELECT policies as the final minor-data access model. Restrict roster and attendance access by explicit role, assigned team, and guardian relationship. This requires policy/RPC design and negative tests before activation.
4. Treat players rows as organization roster metadata only. Resolve any existing LIORVEN player to player_records.user_id and maintain the relationship; do not create a second auth/player account.
5. Reconcile player_affiliations and team_memberships before designing an organization-side link/transfer RPC. This workflow represents institutional roster relationships only; it is not the player's personal career-history log. Never impose a global one-club limit. Store self-entered history separately so arbitrary unregistered club/academy names and multiple entries can be preserved without requiring organization records or owner approval.
6. Do not reuse private.can_register_players unchanged: its present role list is broader than the user's approved role list and its academy branch requirement differs from the club path.
7. Re-audit coach-to-account linkage before coach profile access; coaches still has no user_id column or direct account mapping.
8. Keep public news/trials and player evaluations as proposed capabilities only until their schemas, ownership, moderation, and access controls are designed.
9. No live migration, policy update, seed, or production activation was performed by this audit.
