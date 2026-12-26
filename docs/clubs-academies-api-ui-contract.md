> **Authoritative product decision — 2026-12-26 (supersedes conflicting restrictions below):** Players may enter and maintain their own club and academy registrations freely; LIORVEN must not impose a platform-side one-club limit, block multiple club registrations, or require owner approval for a player's self-declared affiliations. The player and, for a minor, the parent/guardian accept responsibility for the accuracy and authorization of information they enter. LIORVEN's official responsibility is the separate **verified-only LIORVEN Football Passport**: only information and documents actually reviewed and verified by LIORVEN are marked verified. A club asking about a player gets no automatic access; the platform owner may privately send the player's verified Football Passport in response, subject to applicable player/guardian authorization and privacy rules. User-entered affiliations or claims are not LIORVEN-verified facts.

# LIORVEN Clubs & Academies — API and UI Implementation Contract

Status: development specification only. No UI routes, RPCs, migrations, policies, or production features are implemented by this document.

## 1. Shared product rule

Clubs and academies use the same experience and authorization contract. The organization type changes the identity/profile data only. Both are football-only and use the existing organization, academy/branch, team, player, affiliation, guardian, and attendance structures where verified. Club and academy registration/subscription on LIORVEN is free; the platform's later revenue comes from optional paid services requested by players.

Do not duplicate canonical player accounts or create a parallel team/attendance system.

## 2. UI composition

Build shared components with explicit organization context:

- `OrganizationDirectoryPage`: type is club or academy; name/city search; incremental pagination; approved cards only; registration entry.
- `OrganizationOfficialPage`: identity header, approved summary, news, fixtures, trial dates, management contact entry, and the three football sections.
- `OrganizationSectionPage`: Football School groups A/B; Juniors and Youth grouped by birth year.
- `OrganizationTeamPage`: assigned coach/administrator, schedule, fixtures, and role-filtered roster.
- `OrganizationPlayerProfilePage`: basic data, attendance, evaluations, and permitted media.
- `OwnerPlayerLinkDesk`: private candidate resolution and owner-only approve/reject/clarification actions.

The same component receives `organizationType` and a validated organization identifier. Do not create separate club and academy copies of these components.

## 3. Public read contract

Expose a safe public projection, not direct raw-table reads.

### Directory page request

Inputs:
- organization type (club or academy)
- optional normalized name query
- optional city query
- opaque pagination cursor
- bounded page size

Output fields only:
- public organization identifier
- type
- public display name
- city
- approved logo URL/reference
- approved short description
- verification state
- next cursor

Rules:
- Return approved, active organizations only.
- No artificial total-result cap; paginate all results.
- Stable ordering and cursor; enforce a server-side maximum page size.
- Never return internal membership IDs, creator IDs, private contact details, or player data.

### Official page request

Return:
- public organization identity and approved description
- public team/section names only
- approved news, fixtures, and trial announcements
- a contact-management action that routes through LIORVEN permissions

Never return child rosters, guardian data, attendance, evaluations, private media paths, or staff private contact details to a public caller.

## 4. Authenticated team and player read contracts

Every request derives the actor from `auth.uid()`. A client-supplied organization, team, player, coach, or guardian ID is only a requested target, never proof of authorization.

### Team page

Return:
- team identity and public schedule fields
- assigned staff display names where approved
- roster only when the caller passes an explicit role/team/guardian check

Public visitor response contains team name only; no child roster names.

### Roster access

- Assigned coach: players only in currently assigned teams, and only coaching-required fields.
- Authorized organization management: records inside its own organization and only capabilities granted to that role.
- Guardian: only the verified linked child and fields allowed by active guardian permissions.
- Player: self data only, subject to account and privacy rules.
- Platform owner: administrative access through audited owner-only operations.

Do not rely on broad organization membership alone for minor data access.

### Player profile

Separate field groups and authorize each group independently:
- basic profile
- attendance
- evaluations
- images/media

A permission to view progress does not grant media publication permission. A team assignment does not automatically grant access to every historical or sensitive field.

## 5. Add-player and existing-player workflow

The organization-side add action is a request, not an account-creation shortcut. It concerns the organization's internal roster only and is separate from a player's personal football-history page, where the player may record any number of affiliations by name, including unregistered entities, without owner approval.

1. Caller must have an owner-granted `organization.players.add_request` capability for the organization/team scope.
2. Server derives caller and organization scope from authenticated membership and grants.
3. Server validates that the team/branch belongs to the same organization.
4. Private matching checks whether the person may already have a canonical `player_records.user_id`.
5. If a possible existing LIORVEN player is found, return neutral wording only: “هذا اللاعب مسجل بالفعل على LIORVEN. تم إرسال طلب المراجعة إلى إدارة المنصة.”
6. Do not expose candidate account IDs or matching evidence to the organization.
7. Create a pending request for the owner desk. Do not change affiliation or team membership yet.
8. Owner reviews the candidate and any required player/guardian authorization.
9. Only the platform owner can approve or reject. Approval runs atomically, preserves the same canonical player account and existing player history, and appends an audit event.
10. Allow players to enter multiple club and academy affiliations themselves. Do not impose a one-club restriction or require owner approval for self-entry. Mark such affiliations as player/guardian-declared, not LIORVEN-verified. Do not overwrite or erase other affiliation entries when a player adds another.

Use the same workflow for clubs and academies.

## 6. Owner-only operations

The owner desk needs narrowly scoped server-side actions:
- list pending link requests (owner only)
- view private candidate match evidence (owner only)
- request clarification
- reject with reason
- approve link to a club
- approve link to an academy
- approve transfer while preserving prior history

All actions must verify owner authority server-side, lock/recheck relevant rows, validate organization type and team/branch scope, and append an immutable event. A hidden UI button is not an authorization boundary.

## 7. Player declarations and LIORVEN Football Passport

- A player may save unlimited personal-history entries for clubs, academies, and amateur teams, including entities not registered on LIORVEN; no one-club limit or owner approval applies to these declarations.
- The player and, for a minor, the parent/guardian are responsible for the accuracy and authorization of information entered, as accepted in the registration declaration.
- Player-entered affiliations, achievements, and profile claims are labelled as declared/unverified unless LIORVEN has independently verified them. These personal-history declarations are stored separately from institutional player_affiliations rows and do not create or require organization membership.
- The LIORVEN Football Passport is the platform's own verified record. It contains only information/documents actually reviewed and verified by LIORVEN; unverified information must not be represented as verified.
- A club has no automatic right to browse a player's private passport. When a club asks about a player, the request is routed to the platform owner, who may privately send the verified Football Passport subject to relevant player/guardian authorization and privacy rules.
- Free club/academy registration is separate from optional paid LIORVEN services requested by players.

## 8. Role-to-capability mapping

Do not accept a role label typed by a user as authorization. The owner grants capabilities to an authenticated member.

| Approved role label | Minimum intended capabilities |
|---|---|
| Club president | Organization management; roster administration only if explicitly granted |
| Organization administrator | Organization management; player-add request; roster administration |
| Technical director | Team/staff coordination; player-add request; scoped player records |
| General/head coach | Assigned-team roster and coaching records; player-add request only if explicitly granted |
| Coach | Assigned-team coaching access only; no organization-wide roster by default |
| Platform owner | Cross-organization administration and link/transfer decisions, audited |

The database currently has constrained role values that do not exactly represent every display title. Keep display title separate from authorization capability. Reconcile exact role codes and grants before writing migrations.

## 9. Privacy and consent gates

- Public visitor sees organization profile and team names only.
- Minor rosters and profiles are never public.
- Guardian access requires an active verified guardian link and the relevant permission.
- At legal adulthood, guardian access ends unless the adult player explicitly delegates again.
- Images are withheld unless the required purpose-specific consent is active.
- Consent purposes remain separate: profile image, team media, public publication, and AI processing.
- Attendance and evaluations are private.
- Revoked staff membership/team assignment or consent must take effect on the next authorized request.

## 10. Query and performance rules

- Search and roster lists are server-paginated; never fetch all organizations or players into the browser.
- Index only after inspecting actual query plans and existing indexes.
- Avoid N+1 requests for team, staff, and authorized roster summaries.
- Use stable cursor ordering and deterministic empty/loading/error/denied states.
- Public queries must not probe whether a private account exists.
- Keep media in private storage and issue narrowly scoped short-lived access only after authorization.

## 11. Required implementation order

1. Re-audit current schema, grants, policies, indexes, triggers, and SECURITY DEFINER function owners.
2. Finalize role/capability mapping and transfer semantics against actual database constraints.
3. Design safe public projection and bounded directory pagination.
4. Design authenticated team/guardian/coach read functions.
5. Design owner-only player-link request and approval functions.
6. Prepare additive migration proposal and separate policy/grant reduction proposal.
7. Implement shared UI on the development branch.
8. Run build and negative tests under anonymous, authenticated, coach, management, guardian, player, and platform-owner contexts.
9. Verify preview behavior and keep the PR draft pending review.

## 12. Acceptance tests

- Club and academy directories return only approved active public cards.
- Name/city search and pagination work without a fixed total-result cap.
- Public official pages show team names but no minor roster names.
- Public callers cannot read attendance, evaluations, guardian links, affiliations, or media.
- Coach access is limited to assigned teams.
- A revoked team assignment immediately removes coach access.
- Management access is limited to its own organization and granted capabilities.
- Guardian can read only their verified linked child and permitted fields.
- Adult player's guardian delegation is required after adulthood.
- Missing/withdrawn image consent blocks the relevant media output.
- Existing player detection creates no duplicate auth account or canonical player record.
- A player may self-enter multiple club and academy affiliations without a platform-side one-club restriction.
- Adding one affiliation does not silently delete or overwrite another.
- Self-declared affiliations are not presented as LIORVEN-verified.
- A club inquiry is handled by the owner; no automatic access to private passport data is granted.
- The owner may privately send the verified Football Passport subject to player/guardian authorization.
- Organization receives neutral duplicate-registration wording without private account identifiers.
- Pending link requests do not mutate affiliations or team memberships.
- Non-owner cannot approve or transfer, even by direct RPC invocation.
- Owner approval preserves canonical player identity and prior affiliation history.
- Club and academy paths pass the same security tests.
- All public and private lists are paginated and bounded.
- No UI-only permission check is relied on for data protection.

## 13. Explicit non-claims

This contract does not mean the pages, endpoints, permissions, migrations, or tests have been implemented. No live Supabase changes, production deployment, PR merge, paid service, or public activation is authorized by this document.
