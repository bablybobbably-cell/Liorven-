# LIORVEN Player Football History — Data Model and Access Proposal

Status: proposal only. No SQL migration has been generated or applied; no live Supabase schema, RLS, grants, or storage policies were changed.

## 1. Why a separate record is required

The existing `player_affiliations` structure represents relationships to registered LIORVEN organizations and has institutional uniqueness/history rules. It is not suitable for a player's complete personal history because a player must be able to enter free-text names for unregistered clubs, academies, and amateur teams, repeat the same entity for different periods, and save any number of entries.

Keep these concepts separate:
- `player_records.user_id`: one canonical LIORVEN player identity.
- `player_affiliations`: institutional relationship to a registered organization.
- `players` and `team_memberships`: organization-local roster records.
- Proposed `player_football_history_entries`: player-owned, self-declared career-history statements.

## 2. Proposed table shape

Conceptual table: `public.player_football_history_entries`.

Suggested fields:
- `id uuid primary key`.
- `player_user_id uuid not null references auth.users(id)`: canonical player account owner; never accepted as authority from the client.
- `activity_type text not null`: constrained to club, academy, amateur_team, football_school, trial, camp, or other.
- `entity_name text not null`: exact name entered by the player; no organization foreign key required.
- `team_name text null`.
- `city text null`, `country text null`.
- `position_or_role text null`, `age_group text null`.
- `started_on date null`, `ended_on date null`, `is_current boolean not null default false`.
- `description text null` with a conservative length limit.
- `profile_visibility text not null default 'private'`: private or player_page; actual publication remains subject to profile privacy and minor-consent rules.
- `verification_status text not null default 'player_declared'`: player_declared, submitted_for_review, verified, unable_to_verify.
- `verified_by uuid null`, `verified_at timestamptz null`, and internal `verification_note text null`; only owner-controlled review may set verification fields.
- `created_by_user_id uuid not null`: authenticated actor who made the declaration (player or authorized guardian).
- `created_at`, `updated_at`, and optional `deleted_at` timestamps.
- Optional `matched_organization_id uuid null` may be added only after a later schema audit; it is a supplemental match and must never replace `entity_name` or be required for saving.

Do not add a uniqueness constraint on player plus organization name, activity type, or dates. The same name may legitimately appear in different periods or teams. Use a player/date index for efficient profile retrieval, and add indexes only after checking query patterns.

## 3. Write and read authorization

- A signed-in player may create, read, edit, and remove only entries whose `player_user_id` equals the authenticated user's canonical player record.
- Derive the player account from `auth.uid()` and the existing `player_records.user_id`; do not accept an arbitrary player ID as an authorization claim.
- A guardian may create or manage a minor's entries only through a narrow server-side path after verifying the active `guardian_links` relationship and the required consent/permission flags. Do not infer guardianship from names or phone numbers.
- A club, academy, coach, or ordinary organization member receives no read access to the player's personal history merely because the entity is named in an entry.
- Public/player-page display is governed by `profile_visibility`, the player's privacy settings, and required minor/guardian consent. Private history remains private.
- The platform owner may review evidence and update verification status through owner-only audited operations; do not expose owner review notes to players or organizations unless explicitly designed.

## 4. Verification and audit rules

- Every new or materially edited entry defaults to `player_declared`.
- Editing a verified claim must invalidate the old verification and return it to `player_declared` or `submitted_for_review`; never leave altered content marked verified.
- Only an authorized LIORVEN owner/reviewer action can set `verified`, with actor and timestamp recorded.
- Preserve a verification event trail for submit, approve, reject/unable-to-verify, edit-after-verification, and deletion.
- A declaration is not proof that a named organization confirmed the relationship. Do not automatically contact an unregistered entity.
- Only independently verified information may be copied into the private LIORVEN Football Passport. The player's history log and verified passport are separate projections.

## 5. RLS and grants design gates

- Enable RLS on the new table before exposing it through the Supabase Data API.
- Grant only the minimum table privileges needed by authenticated users; rely on row ownership policies, not `TO authenticated` alone.
- Player policies must compare the row owner to `(select auth.uid())` and must prevent changing `player_user_id` on update.
- Guardian writes and owner verification should use narrowly scoped server-side operations with explicit actor checks. Do not solve access by adding broad organization-member policies.
- Revoke default PUBLIC/anon execution on any new privileged functions. If a SECURITY DEFINER function is genuinely necessary, keep it in a non-exposed schema, use a fixed search_path, validate `auth.uid()` inside the function, and grant execute only to the intended role.
- Do not expose verification notes, guardian evidence, or private source documents through public projections.
- Review all existing grants, RLS policies, function owners, and guardian-link semantics before writing executable SQL.

## 6. Required tests before activation

1. Player A cannot read or mutate Player B's history by changing an ID.
2. An unauthenticated caller cannot read or write history.
3. A player can save 20+ academy entries, multiple clubs, and amateur teams.
4. A player can save an entry for an unregistered/free-text entity.
5. Repeated names for different periods are allowed.
6. Creating history never creates an organization, organization membership, roster row, or duplicate `player_records` row.
7. A guardian without an active verified guardian link cannot act for the player.
8. A valid guardian action records the guardian as actor and the player as owner.
9. An organization member cannot read a player's private history by virtue of organization membership.
10. A public profile displays only entries explicitly allowed by privacy and consent settings.
11. Editing verified content removes its verified state until reviewed again.
12. Only the owner/reviewer can mark an entry verified.
13. Unverified history never appears as verified in the Football Passport.
14. Deleting or hiding a history entry does not change institutional `player_affiliations` or team roster memberships.

## 7. Non-goals and safety boundaries

- No one-club limit or cap on academy count.
- No requirement that a named club or academy be registered on LIORVEN.
- No owner approval gate for saving a player's own history.
- No automatic creation of fake organizations or memberships.
- No public access to the private LIORVEN Football Passport.
- No live migration, production data change, new paid service, production deployment, or PR merge without explicit approval.