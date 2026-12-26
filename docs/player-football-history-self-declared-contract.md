# LIORVEN Player Football History — Self-Declared Records

Status: approved product contract / implementation proposal. This document defines the player's personal football-history record. It does not implement UI, database changes, RPCs, RLS, or production activation.

## 1. Core rule

A player may record their football journey freely, with no platform-imposed count limit and no requirement that a named club, academy, school, or amateur team be registered on LIORVEN.

Examples include:
- One current club, including a club joined from football school.
- Any number of academies attended over the player's lifetime, including 20 or more.
- Previous clubs and youth teams.
- An informal/amateur team formed with friends for private or friendly matches.
- Training periods, trials, camps, and development experiences where the player chooses to record them.

The platform must save the player's submitted history even when the named entity does not exist in LIORVEN's organization directory.

## 2. Player-owned entry fields

Each history entry should support:
- Activity type: club, academy, amateur team, football school, trial, camp, or other football activity.
- Entity name exactly as entered by the player (required).
- Optional city/country.
- Optional team, age group, or training group.
- Optional role/position.
- Start date/year and end date/year; allow an ongoing/current entry.
- Optional short description.
- Optional supporting documents/media, subject to private-storage and consent rules.
- Created/updated timestamps and the declaring account.

Do not require an organization ID, organization subscription, invitation, club approval, academy approval, or owner approval to save the entry. A later optional match to a registered organization may be suggested, but it must not replace or discard the original entered name.

## 3. Unlimited and non-exclusive history

- No maximum number of clubs, academies, or amateur teams.
- Multiple clubs may be recorded across a player's history; no one-club rule.
- Multiple academies may be recorded, including overlapping periods.
- Club, academy, and amateur activity may coexist.
- Do not automatically close, delete, or overwrite another entry when a new entry is added.
- Allow the same named entity to appear more than once when the player is recording different periods or teams.
- The player can correct or remove their own unverified declaration, subject to a minimal audit/retention policy that does not expose deleted private data.

## 4. Declaration and verification labels

Every entry must carry a clear provenance state:
- **Player-declared — not verified by LIORVEN:** saved from the player's or authorized guardian's input; this is the default.
- **Submitted for review:** evidence has been provided and awaits review.
- **Verified by LIORVEN:** only after an authorized LIORVEN reviewer has actually checked the relevant evidence.
- **Unable to verify / rejected for verification:** the claim remains visible to the player as a declaration, but must not be represented as a verified fact.

Saving a declaration is not an endorsement by LIORVEN and must not imply that the named organization confirmed the relationship. Do not contact an unregistered organization automatically merely because its name was entered.

## 5. Minor accounts and declaration responsibility

For a minor, the required player/parent/guardian declaration and consent flow applies according to LIORVEN's approved guardian rules. The player and parent/guardian are responsible for the accuracy and authorization of information they submit. A guardian's authority is limited by the platform's minor-to-adult rules; after legal adulthood, guardian authority ends unless the adult player explicitly delegates it again.

Do not activate a minor-facing declaration flow until the approved legal wording, guardian identity/authority checks, and adulthood transition rules have been implemented and reviewed.

## 6. Separate from institutional roster membership

This personal history is not the same thing as:
- `player_affiliations`, which represents an institutional player-to-organization relationship.
- `players`, which represents an organization-local roster/person row.
- `team_memberships`, which represents an organization-local team roster relationship.

Do not force a player-history entry into those tables. Existing institutional foreign keys and unique indexes may require a registered organization and may intentionally prevent duplicate current roster rows; they must not block personal history entries.

Use a dedicated player-owned declaration store (conceptual name: `player_football_history_entries`) or an equivalent existing structure only if a schema audit proves it safely supports:
- free-text entity names,
- unregistered entities,
- unlimited multiple entries,
- repeated periods for the same entity,
- player ownership derived from the authenticated session,
- clear declared-versus-verified provenance.

Never accept a client-supplied player user ID as authority. Derive the canonical player key from the authenticated account and the existing `player_records.user_id` relationship.

## 7. LIORVEN Football Passport

The public/player-entered history and the private LIORVEN Football Passport are distinct:
- The history page may show all player-declared entries with clear unverified labels and the player's privacy controls.
- The LIORVEN Football Passport contains only information and documents actually reviewed and verified by LIORVEN.
- Unverified declarations must never silently flow into the verified passport section.
- A club has no automatic access to the private passport. A club inquiry goes to the platform owner; the owner may privately send the verified passport only after required player/guardian authorization and privacy checks.
- A player's unverified history entry is not a passport credential and does not establish an official club registration.

## 8. Acceptance tests

1. A player can save 25 or more academy entries without a count-limit error.
2. A player can save multiple club entries, including overlapping periods, without a one-club restriction.
3. A player can save an amateur team formed with friends.
4. A player can enter a club or academy name that is not present in the LIORVEN directory.
5. Saving an unregistered entity does not create a fake organization or organization membership.
6. Saving a history entry does not create a duplicate `player_records` row.
7. Saving a new entry does not overwrite, close, or delete other entries.
8. The default provenance is clearly player-declared and not verified by LIORVEN.
9. Only an authorized review action can change provenance to verified.
10. Unverified history is not represented as verified content in the private Football Passport.
11. A club cannot browse a player's private passport or private history merely because the club name appears in a declaration.
12. A minor's declaration requires the approved guardian/consent flow; adulthood ends guardian authority unless explicitly re-delegated.
13. A player can correct an unverified entry without changing institutional roster membership.
14. Duplicate-looking names are preserved as user-entered history and are not auto-merged into an organization.

## 9. Implementation boundaries

- First inspect the live schema, constraints, indexes, grants, RLS, and existing player profile UI.
- Map the conceptual declaration store to the smallest safe additive design; do not reuse `player_affiliations` unless it demonstrably supports arbitrary unregistered names and repeatable history.
- Implement on the development branch only.
- No live Supabase migration, policy/grant change, storage change, paid service, production deployment, or PR merge without explicit user approval.
- Preserve the approved visual design of the Player page; add functionality without rearranging or restyling the approved interface.