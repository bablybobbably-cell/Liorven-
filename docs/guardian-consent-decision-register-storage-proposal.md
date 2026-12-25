# LIORVEN Guardian Decision Register — Storage and Search Design

Status: **Design proposal only. Not applied to the live Supabase project.**

## Verified identity model
- Canonical player key: `public.player_records.user_id`; do not create duplicate player records.
- Player display name: `public.profiles.display_name`; date of birth: `public.player_records.date_of_birth`.
- Existing guardian relationship: `public.guardian_links`, protected by RLS and an audit trigger.
- Existing owner check: `private.is_platform_owner()`.
- Important discrepancy: existing guardian helper SQL currently uses 18 years, while the proposed Egyptian civil-majority policy discussed in this project uses 21. No age-expiry/delegation change should be made until Egyptian counsel confirms the applicable threshold and the migration history is reconciled.

## Append-only decision events
Proposed `public.guardian_consent_events`, keyed to the existing player UUID, records:
- player UUID, guardian Auth UUID, actor UUID and actor role;
- event type (grant, refusal, withdrawal, media/profile choice change, deletion request/processing, guardian-link request/approval/rejection, delegation grant/revocation);
- decision dimension (registration/data, media publication, in-platform profile) and boolean choice where applicable;
- guardian relationship and authority-verification method/reference;
- exact consent text, consent version, privacy-policy version, timestamp, and limited non-secret metadata.

Enable RLS and deny direct client table access. Use narrowly scoped server-side RPCs with fixed search_path and explicit actor checks. Reject UPDATE/DELETE with a trigger; corrections and withdrawals are new events. Never store passwords, OTPs, or unnecessary identity-document contents.

## QR lookup
Proposed separate `public.player_qr_lookup_tokens`: canonical player UUID, unique token hash, created/rotated/revoked timestamps. QR payload carries only a high-entropy opaque token. Store only its cryptographic hash. Owner authentication is still required; QR is not authorization. Tokens can be rotated/revoked and every lookup is audited.

## Owner-only search
One server-side endpoint accepts exactly one of:
- partial/full player name (return disambiguation candidates);
- canonical player UUID / LIORVEN identifier;
- QR token (hash and resolve; never echo it).

Every call requires authenticated `auth.uid()` and `private.is_platform_owner()`. Search results contain only minimum identity fields needed to distinguish duplicates. A second owner-only RPC returns the selected player's full chronological timeline. Never expose guardian contact details or authority documents in search results.

## Retention and deletion
Keep decision evidence only while a lawful retention basis exists. A deletion request is itself recorded. At the end of the lawful retention period, delete or irreversibly de-identify records as required. Do not promise universal deletion within three days without legal validation. Historical events retain the exact policy and consent versions.

## Registration integration gap
Current `PlayerSelfRegistrationStart.createPlayerRecord` inserts a `player_records` row after DOB/position entry with status `incomplete`; it does not first collect guardian consent. The live schema has no consent-event table. Do not simulate legal consent in localStorage. Implement the registration gate together with the reviewed migration and server-side RPC so consent and registration transition are atomic.

## Required tests
Duplicate full names; partial-name privacy; non-owner denial; QR resolution, rotation and revocation; exact UUID lookup; full owner timeline; rejected event UPDATE/DELETE; withdrawal as a new event; independent media/profile choices; guardian-reference minimization; approved retention schedule; all counsel-approved age bands.

## Release boundary
Design only. Reconcile with live migration history, test in an isolated Supabase project, obtain Egyptian legal review of age/consent/retention wording, and obtain explicit approval before any production database change or deployment.


## Verified implementation review — 2026-12-26

The development branch source was inspected directly:
- File: `main.jsx`, component `PlayerSelfRegistrationStart`.
- `createPlayerRecord(event)` validates the date is present and not in the future, then directly inserts `user_id`, `date_of_birth`, `playing_position`, and `registration_status: "incomplete"` into `public.player_records`.
- There is no consent form, guardian identity/authority check, consent-event write, or server-side atomic transaction in this path.
- The component's `refresh()` reads the existing player record by `user.id`; the registration form is shown only when no record exists. This means a safe gate must be integrated before the first insert, while preserving the canonical one-record-per-user rule.
- Live function `private.guardian_has_player_permission` uses an 18-year cutoff for both minor permissions and adult delegation. `private.respond_to_guardian_request` also rejects players at/above 18; `private.set_adult_guardian_delegation` allows delegation from 18. These are current production definitions, not merely UI assumptions.
- `private.is_platform_owner()` checks an active `platform_owner` membership in an active organization.

### Required implementation sequence
1. Obtain legal sign-off on separate age rules for account registration, data-consent authority, civil majority/guardian authority, and retention.
2. Define the trusted guardian verification route and evidence reference; do not accept a self-asserted guardian identity as proof.
3. Add the append-only consent-event and opaque QR-token storage with owner-only audited RPCs, tested in an isolated Supabase project.
4. Add one server-side registration RPC that validates actor/age/required consents and creates the canonical `player_records` row plus the corresponding consent events in one transaction. Client code must call this RPC instead of inserting directly.
5. Add owner search by name, canonical player UUID/LIORVEN identifier, and QR token; require owner auth on every search and timeline request, and audit both.
6. Add negative tests for direct client writes, non-owner lookup, duplicate player records, duplicate names, QR rotation/revocation, and event mutation attempts.

### Safety status
No production schema, policies, functions, or data were changed during this review. No client code was changed. The registration gate must not be represented as implemented until the server-side RPC and isolated tests exist.


## Live migration-history reconciliation — 2026-12-26

Read-only Supabase migration listing completed successfully. The live project contains the registration/guardian security migration sequence, including:
- `20261220182954_player_registration_and_guardian_links`
- `20261220183403_guardian_age_expiry_and_adult_delegation`
- `20261220183409_correct_adult_guardian_delegation_actor_check`
- `20261220184319_restrict_internal_guardian_permission_helper`
- `20261224185501_remove_redundant_player_documents_policy`
- `20261225053105_add_guardian_public_profile_consent_and_protect_minor_search`

The latest migration currently listed in the live project is `20261225080644_liorven_avatar_storage`.

This confirms that a consent-register migration must be additive and must preserve existing restricted table privileges, guardian-link audit behavior, owner checks, and public-player privacy. It must not replace or weaken prior security migrations. No migration was applied during this review.

### Current implementation boundary
The repository branch contains the design and test plans, but the live migration history is not itself a substitute for version-controlled migration SQL. Before authoring an executable migration, capture the exact definitions and grants for the affected functions/tables and establish a reproducible migration baseline in an isolated project. Until then, keep the next SQL artifact explicitly marked as a non-executable design/test specification.


## Live privilege and policy verification — 2026-12-26

A second read-only catalog inspection clarified the current request path:
- `public.guardian_links` has RLS enabled. Its authenticated INSERT policy accepts only a row whose `guardian_user_id = auth.uid()`, `status = 'pending'`, all permission flags are false, and review fields are null. Its SELECT policy exposes only rows where the authenticated user is one of the two participants.
- However, the current table grants show `authenticated` has SELECT only on `guardian_links`; INSERT is granted to `service_role` and `postgres`, not to `authenticated`. Therefore the INSERT policy is not, by itself, proof that a guardian can currently submit a request through the client Data API. Do not add an INSERT grant merely to make the policy usable; first design and test the intended trusted request RPC.
- `public.player_records` likewise shows SELECT only for `authenticated` in the inspected table grants. Its RLS policies include a narrowly constrained self-INSERT policy for an `incomplete` record and a self-UPDATE policy, but the table grant output does not show authenticated INSERT or UPDATE. This is a material mismatch to reconcile with the frontend's direct insert/update path before changing registration.
- Both tables have RLS enabled (not FORCE RLS). `guardian_links` retains the `audit_guardian_link_change` trigger for INSERT/UPDATE/DELETE. `player_records` retains registration audit, birth-date and status guards, guardian update limiting, status notification, role assignment, and updated-at triggers.
- `private.guardian_has_player_permission` currently treats under-18 players as minors for the three guardian permissions and permits adult delegation from 18 when the delegation timestamps and permission flag allow it. This remains a production fact, not a legal recommendation.
- The live permission function is SECURITY DEFINER with an empty search_path; the owner check is SECURITY DEFINER and checks active owner membership in an active organization. Any new RPC must preserve explicit actor checks and must not broaden either function's reach.

### Newly identified blockers
1. Reconcile frontend direct-write calls with actual authenticated table grants and RLS before designing the registration RPC. A policy alone does not grant SQL privileges.
2. Verify the exact internal guardian request/response function definitions and their EXECUTE grants before choosing the server-side call path.
3. Do not create a Supabase development branch yet: the project currently has no development branches. Branch creation can incur hourly compute charges and requires the user's cost approval; no branch or paid resource has been created.
4. No production database change, client-code change, merge, or deployment was performed in this verification.


## Guardian RPC and frontend call-path verification — 2026-12-26

Read-only inspection of all live routines whose names contain `guardian`, plus the development-branch `main.jsx`, established the following:
- There is no live routine named for creating/requesting a guardian link. The only request-related trigger behavior is the audit trigger that records an INSERT if one occurs; it does not create or authorize a request.
- The current development-branch `main.jsx` contains no references to `guardian_links`, `respond_to_guardian_request`, `set_adult_guardian_delegation`, or `guardian_update_player_registration_details`. The player self-registration path still directly inserts into `public.player_records`.
- The live internal routines `private.respond_to_guardian_request`, `private.set_adult_guardian_delegation`, and `private.guardian_update_player_registration_details` are SECURITY DEFINER and have authenticated EXECUTE on their private-schema functions. They perform actor checks internally: the player must respond to a pending link; only the player can grant/revoke adult delegation; guardian registration assistance requires the corresponding active permission and an incomplete/rejected registration.
- Their `public.*` wrapper functions currently show EXECUTE for `postgres` and `service_role`, but not `authenticated`. Therefore the public wrappers are not currently an authenticated-client RPC path. Do not grant authenticated EXECUTE without a reviewed design and tests.
- The live `guardian_get_player_profile_summary` and `guardian_get_player_progress` public wrappers likewise show no authenticated EXECUTE grant in the inspected ACL output. The internal private functions have their own actor/permission checks; do not infer that a public client can call them through PostgREST.
- The live `private.write_audit_event` is executable only by postgres in its inspected ACL. Existing audit triggers call it under their definer context; new client-facing routines should not expose it directly.

### Confirmed integration gap
There is currently no connected end-to-end guardian request/approval flow in the inspected player registration frontend. A guardian request UI/RPC cannot be assumed to exist just because the table, policies, triggers, and internal routines exist. The registration insert also has no consent-event write and is not transactionally coupled to any guardian decision.

### Safe implementation order
1. Resolve the mismatch between the frontend direct INSERT and actual table grants/RLS, without broadly granting client table writes.
2. Design one narrowly scoped server-side guardian request endpoint and one player approval endpoint; keep the approval actor check in the database.
3. Design the player registration endpoint to atomically validate the applicable consent and create the one canonical player record plus immutable decision events.
4. Only after age/legal sign-off and an isolated test baseline, add owner-only audited search and QR resolution.
5. Verify each endpoint's effective EXECUTE grants, table privileges, RLS behavior, audit events, and negative cases using authenticated/non-owner test identities.

No grants, routines, frontend code, policies, or production data were changed by this verification.


## Effective guardian RPC ACL and migration-state verification — 2026-12-26

A second read-only SQL pass checked effective schema/table/function privileges rather than relying only on policy definitions:
- `authenticated` has USAGE on both `public` and `private`; `anon` has USAGE on `public` but not `private`. The database session returned no value for `current_setting('pgrst.db_schemas', true)`, so this query did not establish which schemas PostgREST currently exposes. Do not assume that `private` is or is not exposed from this setting result alone.
- The five `public.*` guardian wrappers (profile summary, progress, registration update, request response, adult delegation) have no EXECUTE for `authenticated` or `anon`; they are executable by `service_role`. This confirms there is no normal authenticated-client call path through those public wrappers at present.
- The corresponding internal `private.*` routines have EXECUTE for `authenticated` (and not `anon`). This is an internal privilege fact, not permission to expose the private schema or to call these routines directly from the browser. Exposure configuration and actor/permission behavior must be reviewed before any endpoint is wired.
- `authenticated` has SELECT but no INSERT, UPDATE, or DELETE on either `public.guardian_links` or `public.player_records`. This confirms the frontend's current direct player-record INSERT cannot be relied on to work with the live grants, regardless of the presence of RLS policies.
- The Supabase migration-history listing returned 129 recorded applied migration entries, including the guardian and player-registration migrations already listed above. A development-branch lookup returned no branches. The corresponding SQL migration source files were not found at the conventional `supabase/migrations/` path on the development branch, so the live migration history is not yet a reproducible source baseline.

### Updated implementation blockers
1. Obtain the exact PostgREST exposed-schema configuration and the original SQL source for the applied migrations before designing a callable RPC surface.
2. Reconcile the frontend registration INSERT with the live table grants by replacing it with a narrowly scoped, actor-checked server endpoint; do not add broad table grants.
3. Keep authenticated EXECUTE off the public wrappers until each wrapper has a reviewed actor check, safe schema exposure, and negative tests. Do not grant browser access to generic audit-writing helpers.
4. Do not create a Supabase development branch without cost approval. No branch, schema, grant, routine, frontend, or production data was changed in this verification.


## Registration component call-surface check — 2026-12-26

A focused read of the complete `PlayerSelfRegistrationStart` component on `liorven-e-academy-v1` confirms:
- It reads `player_records`, `player_affiliations`, `player_documents`, and `branches`; it calls `get_joinable_entities` and `register_my_player_affiliation`.
- It directly INSERTs `player_records` during initial registration, INSERTs `player_documents` for uploaded files, and attempts UPDATE on `player_records` when resubmitting a rejected/incomplete review.
- The document-type dropdown includes `guardian_authorization`, but this is only an uploaded-document category. It is not an electronic consent/guardian identity verification flow, does not record the exact consent text/version or decision timestamp, and does not atomically authorize registration.
- The component contains no guardian-link table call, guardian request/approval RPC, guardian consent checkbox, or immutable consent-decision event write. The references to guardian authorization are limited to the document label/status display.

This confirms the next code change must not simply add a checkbox to the existing component: registration writes currently conflict with the live table grants, and consent + canonical player-record creation need one trusted transactional endpoint. No code or database changes were made.


## Adjacent registration operations privilege check — 2026-12-26

The same read-only check separated the blocked canonical registration writes from the operations that are already supported:
- `authenticated` has INSERT and SELECT on `public.player_documents` (but no UPDATE/DELETE), matching the component's document-row insert path. This does not turn a `guardian_authorization` upload into recorded consent.
- `authenticated` has SELECT but no INSERT/UPDATE/DELETE on `public.player_affiliations`; the component correctly uses the `register_my_player_affiliation` RPC rather than inserting that table directly.
- `register_my_player_affiliation` is executable by authenticated users through its public wrapper. Its private SECURITY DEFINER implementation checks `auth.uid()`, requires an approved and verified canonical player record, validates active club/academy/branch/team ownership, and inserts or reuses the affiliation. It is therefore a post-verification affiliation path, not a registration-creation path.
- `get_joinable_entities` is likewise authenticated-callable and its private implementation requires an authenticated user and returns active academies/clubs.

This narrows the required repair: preserve the existing document upload and post-verification affiliation RPCs; replace only the unsupported player-record creation/resubmission path with a reviewed atomic registration + consent endpoint. Do not grant direct authenticated INSERT/UPDATE on `player_records` as a shortcut. No code or database changes were made.
