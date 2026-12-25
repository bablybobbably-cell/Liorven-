# LIORVEN Guardian Decision Register — Storage and Search Design

Status: **Design proposal only. Not applied to the live Supabase project.**

## Existing identity model verified against the live schema
- Canonical player key: `public.player_records.user_id` (the existing Auth user UUID). Do not create a duplicate player identity.
- Display name: `public.profiles.display_name`.
- Date of birth: `public.player_records.date_of_birth`.
- Existing guardian relationship: `public.guardian_links`, already protected by RLS and an audit trigger.
- Existing owner predicate: `private.is_platform_owner()`.
- Existing guardian permission helpers currently use an 18-year threshold in their SQL. This conflicts with the separately discussed Egyptian civil-majority threshold of 21. Do not change guardian expiry/delegation rules until Egyptian counsel confirms the applicable threshold and the existing migrations are reconciled.

## Proposed append-only records
Create a dedicated `public.guardian_consent_events` table keyed to the existing `player_records.user_id`, with:
- `id uuid primary key`, `player_user_id uuid not null references public.player_records(user_id)`, `guardian_user_id uuid not null references auth.users(id)`.
- `event_type text` constrained to consent_granted, consent_refused, consent_withdrawn, media_consent_changed, profile_visibility_changed, deletion_requested, deletion_processed, guardian_link_requested, guardian_link_approved, guardian_link_rejected, delegation_granted, delegation_revoked.
- `decision_key text` for the distinct consent dimension (registration_data, media_publication, in_platform_profile).
- `decision_value boolean` nullable only for non-boolean workflow events.
- `guardian_relationship text`, `authority_verification_method text`, `authority_reference text` (store only a protected reference, not unnecessary identity-document contents).
- `consent_text text`, `consent_version text`, `privacy_policy_version text`.
- `actor_user_id uuid`, `actor_role text`, `created_at timestamptz default now()`, `metadata jsonb` limited to non-secret audit facts.
- No update/delete permission for anon or authenticated. A trigger rejects UPDATE and DELETE. Corrections are represented by a new event, never rewriting history.
- RLS enabled; no direct client table access. All reads/writes occur through narrowly scoped SECURITY DEFINER RPCs with fixed search_path and explicit actor checks.

## QR lookup
Create a separate `public.player_qr_lookup_tokens` table:
- `player_user_id uuid primary key references public.player_records(user_id)`.
- `token_hash text unique not null`, `created_at`, `rotated_at`, `revoked_at`.
- Store only a cryptographic hash of a high-entropy random QR token; never store or return the raw token in the decision register.
- QR payload contains only the opaque token. The server hashes it, resolves the canonical player ID, checks owner authorization, and writes an access-audit event.
- QR tokens are rotatable/revocable. They are not a substitute for owner authentication.

## Owner-only search RPC contract
One server-side search endpoint accepts exactly one of:
- `p_name_query text` (partial/full name; returns a disambiguation list),
- `p_player_id uuid` (internal canonical ID; UI may show a separate stable LIORVEN public identifier),
- `p_qr_token text` (resolved by hash; never echoed).

Every call first requires `auth.uid() is not null` and `private.is_platform_owner()`. Search results return only minimal disambiguation fields: player ID, display name, date of birth, and masked affiliation if a verified source is available. A second owner-only RPC fetches the selected player's full decision timeline. Do not expose guardian phone/email, authority documents, or QR token values in search results.

## Retention and deletion
- Preserve decision history only while a lawful retention basis exists. A deletion request is itself an event.
- When the retention basis expires, delete or irreversibly de-identify records as required; append-only is not an excuse for indefinite unlawful retention.
- Never promise universal deletion within a fixed three-day period without legal validation.
- Record the exact consent and privacy-policy versions so historical decisions remain interpretable.

## Required tests before enabling
1. Two players with identical full names are returned as separate candidates.
2. Partial-name search does not reveal records to non-owner users.
3. QR token resolves only after owner authorization; raw token is never returned.
4. Revoked/rotated QR tokens stop resolving.
5. Player-ID lookup resolves exactly one existing player record.
6. Owner can read the full ordered timeline; player/guardian/coach/anonymous cannot use owner search.
7. UPDATE/DELETE of an existing decision event is rejected.
8. A withdrawal creates a new event and changes only the effective state; old events remain unchanged.
9. Separate media and profile choices do not silently grant each other.
10. Guardian identity/authority references are minimized and protected.
11. Retention/deletion process is tested against the legally approved schedule.
12. Registration gate is tested for each counsel-approved age band.

## Registration integration gap
The current `PlayerSelfRegistrationStart.createPlayerRecord` inserts a `player_records` row immediately after DOB/position entry with status `incomplete`; it does not first collect guardian consent. Existing schema has no consent-event table. Do not fake this in localStorage or create a client-only audit trail. Implement the registration gate only together with the reviewed database migration and server-side RPC, so the consent record and registration transition can be committed atomically.

## Release boundary
This is a proposal, not an applied migration. Reconcile it with the live migration history, test on an isolated Supabase project, obtain legal review of age/consent/retention wording, and request explicit approval before applying any production database change or production deployment.
