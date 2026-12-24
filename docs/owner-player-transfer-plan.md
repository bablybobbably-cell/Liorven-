# LIORVEN — Owner-managed player affiliation transfer

Status: draft implementation on `feat/owner-player-transfer`. The UI, SQL migration, consent flow, and audit workflow are implemented in this branch. The migration has not been applied to any database; production schema, data, and deployment remain unchanged.

## Verified existing building blocks

- `private.is_platform_owner()` checks an active `organization_members` membership with role `platform_owner` on an active organization.
- `public.player_affiliations` supports `active` and `ended` rows, with end-state constraints and partial unique indexes preventing duplicate active club/academy affiliations.
- `public.players` has a unique organization/user pairing, so a destination-organization player row can be created without creating a second auth account.
- `private.audit_events` already records actor, target, entity, event, details, and timestamp. Its writer `private.write_audit_event(uuid,text,text,text,jsonb)` is not executable directly by authenticated users.
- Player self-registration remains separate in `private.register_my_player_affiliation(...)`; it must not be modified by this feature.
- `guardian_links_effective` automatically expires guardian permissions at adulthood unless the adult player explicitly delegates them.

## Implementation progress

- [x] Owner-only exact-email lookup of an approved, verified player account.
- [x] Separate active club and academy destination lists.
- [x] Request record bound to a specific destination with a seven-day expiry.
- [x] Direct adult-player consent and currently authorized guardian consent, including effective adult delegation.
- [x] Owner-only transactional execution with rechecks for approval, consent, guardian authority, and destination activity.
- [x] Preserve the same auth account and historical affiliations; end only the prior affiliation of the same type.
- [x] Deactivate only prior-organization roster rows and close open team memberships while preserving history; keep a reused destination roster row active when moving between academies under the same organization.
- [x] Audit request, consent, cancellation, and execution events.
- [x] Cancel older live requests of the same affiliation type when a new destination is selected.
- [x] Present pending/consented requests as expired after their deadline and disable consent actions for expired requests.
- [x] Clear a reused destination roster row's stale branch assignment when the transfer does not select a specific branch.
- [x] Reject missing or future birth dates at request, consent, and execution boundaries.
- [x] Add owner and player/guardian UI.
- [x] Vercel preview build for the latest branch commit.
- [ ] Apply and test the migration on an isolated database (not available without a separate database; production remains untouched).
- [ ] Run SQL authorization, consent, expiry, concurrency, and regression tests.
- [ ] Complete browser-level end-to-end testing.

This implementation is still a draft until the unchecked database and end-to-end tests pass.

## Required implementation

1. Owner-only player lookup by exact account identifiers and verified registration state. Do not merge accounts or treat matching names as identity proof.
2. A transfer-request/consent record. A platform owner may initiate a proposed transfer, but the transfer must not execute until the player consents; for a minor, require the currently authorized guardian consent path. At adulthood, require the player directly or an active explicit adult delegation where legally appropriate.
3. Owner-only active destination list, separated into clubs and academies. Academy selection validates academy and organization status. This iteration is academy-level and does not select a branch; the new affiliation and any reused destination player row intentionally use `branch_id = null`.
4. A single transactional execution RPC that rechecks owner permission, identity approval, consent, destination status, and current affiliations at execution time; locks the player's affiliation rows; ends only the prior affiliation of the same entity type; marks old organization `players` rows inactive and closes their open `team_memberships`; creates/reuses and activates the destination `players` row for the same auth user; inserts the new `player_affiliations` row with `source='admin'` and `created_by=auth.uid()`; and writes one audit event containing old/new affiliation IDs and destination identifiers.
5. A minimal owner dashboard section with search, club/academy choice, destination selection, a confirmation showing player and destination names, and a result/history view. Never expose verification document storage paths or raw identity documents in the dashboard.
6. Automated tests and a production deployment only after review.

## Important schema observations / blockers

- `player_records` has no normalized identity-document number or global identity key. Therefore duplicate-account detection cannot safely be automated from names. A future verified identity key needs a privacy-preserving design (normalization, restricted access, retention policy, and uniqueness rules) before cross-account matching.
- Existing player documents contain review status and storage metadata, but not a structured verified identity result. A document marked approved alone must not be interpreted as proof that two accounts are the same person.
- Guardian links expose effective permissions, but the transfer workflow still needs an explicit, auditable consent action tied to a specific destination and request. Existing general guardian permissions are not blanket transfer consent.
- The audit writer is private and owner/admin-only execution is not granted directly; call it only from a carefully permission-checked SECURITY DEFINER function.
- Club affiliations prohibit branch IDs; academy affiliations can carry academy/branch IDs.
- Existing player self-join currently creates an active affiliation without organization approval. Keep that behavior unchanged; this owner transfer workflow is separate.

## Transfer semantics

- Club-to-club: end the previous active club affiliation, then create the new club affiliation.
- Academy-to-academy: end the previous active academy affiliation, then create the new academy affiliation.
- A club transfer must not alter academy affiliation; an academy transfer must not alter club affiliation.
- Preserve all old affiliation rows, player records, auth account, profile history, and statistics.
- If the player is already actively affiliated with the selected destination, return an idempotent “already linked” result without duplicating rows.

## Static validation

Run the source-level regression checks with:

```bash
npm run test:transfer-static
```

These checks guard key SQL invariants (RPC security settings, owner gates, RLS/direct grants, consent and expiry checks, roster history, audit events, and no new Auth account creation). They do not execute PostgreSQL and do not replace isolated-database or browser end-to-end tests.

## Test matrix

- Non-owner cannot search, list destinations, request, consent on behalf of a player, or execute.
- Owner can only list active clubs and academies whose parent academy organization is active and has the expected organization type; academy-level transfers do not assign a branch.
- Unverified/rejected player cannot be transferred.
- Similar names do not cause account merging.
- Player consent is bound to the exact destination and expires if destination/request changes.
- Minor transfer requires active authorized guardian consent; adulthood requires direct player consent unless an explicit valid adult delegation is in effect.
- Expired/revoked guardian link cannot approve.
- Academy parent-organization reassignment after consent is rejected; the destination organization must still match the request snapshot.
- Concurrent duplicate requests/executions do not create duplicate active affiliations.
- Expired pending/consented requests are displayed as expired and cannot accept consent or execute.
- Missing/future birth dates are rejected at all transfer boundaries.
- Club transfer ends only prior club affiliation; academy transfer ends only prior academy affiliation.
- Destination player row is created/reused and active for the same `auth.users.id`; old organization roster rows become inactive and open team memberships receive `left_on`; no new auth account is created.
- Full audit event is written atomically with the transfer.
- Failure at any step rolls back both affiliation changes and audit event.
- Existing self-registration and self-join regression tests pass.

## Deployment safety

Do not apply migrations to the production Supabase project, merge this branch, or deploy to production until the consent model, identity-verification boundary, SQL tests, UI tests, and rollback plan have been reviewed.
