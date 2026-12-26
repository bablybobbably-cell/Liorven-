# Clubs & Academies — verified schema gap audit

Audit date: 2026-12-26
Project: `fclcbmcwiljtlbrmmfei`
Method: read-only `information_schema.columns` query and table metadata inspection.
No schema, data, policy, storage, or production changes were made.

## Verified shared structures

- `public.organizations`: `id`, `name`, `slug`, `sport_focus`, `organization_type`, `country_code`, `status`, `created_by`, `created_at`.
- `public.academies`: `id`, `organization_id`, `name`, `city`, `status`, timestamps.
- `public.branches`: `id`, `organization_id`, `academy_id`, `name`, `address`, timestamps.
- `public.teams`: `id`, `organization_id`, `name`, `branch_id`, `age_group`, `sport_id`, timestamps.
- `public.players`: organization-scoped operational player row; has nullable `user_id`, name and sporting fields.
- `public.player_records`: canonical LIORVEN player identity keyed by `user_id`.
- `public.player_affiliations`: links canonical player user to entity type, organization, optional academy/branch/team, status, source, creator, and dates. It already supports `entity_type` values `academy` and `club`.
- `public.organization_members` and `public.academy_memberships`: existing membership structures with constrained role/status values.

## Material gaps for the approved directory

1. `organizations` has no city column. `academies` has a city, but a public academy directory should not require raw table access or infer a club's city.
2. The inspected `organizations` columns do not include a logo path, public description, public contact route, or explicit verification timestamp/flag.
3. Public news, fixture, and trial-date records were not established by this column audit; do not point the public UI at unrelated operational tables.
4. Public organization cards must not join `players`, `player_affiliations`, guardian links, attendance, or private media.
5. `players.user_id` is nullable and is not the canonical player account key. Account identity must continue to use `player_records.user_id`; never create a duplicate player account during organization linking.
6. `player_affiliations` already stores prior and current affiliation state, but owner-approved transfer semantics and immutable audit events must be checked/implemented before using it for a transfer workflow.

## Recommended next implementation slice

Create a narrowly scoped public profile projection for organizations (either a dedicated `organization_public_profiles` table or a carefully reviewed additive extension). It should own only approved public fields:
- organization_id (unique FK)
- city
- logo storage reference (not an unrestricted public storage path)
- short public description
- public visibility/approval state
- approved_at and approved_by

Keep organization type and public name sourced from the organization record, and academy city/profile synchronization explicit. Use a security-invoker view or an authenticated/anon-safe RPC with bounded cursor pagination only after grants and RLS are reviewed. Do not expose raw organization membership or player tables.

Before implementation, inspect existing constraints, triggers, grants, policies, storage buckets, and organization status values. Define an owner-reviewed organization registration and verification path. Add news/fixtures/trials as separate moderated public-content records only when their ownership and publication rules are defined.

## UI status

The shared directory component exists on `liorven-e-academy-v1` and is connected to the app navigation. Search fields are presentation-only until a safe public query endpoint exists. Registration is intentionally disabled. The page does not query raw tables and shows no unverified sample organizations.

## Not done / not claimed

- No migration or SQL DDL applied.
- No RLS/policy/grant changes.
- No public endpoint or search query deployed.
- No logo/profile/news/fixture/trial storage integration.
- No player linking or transfer workflow activated.
- No production deployment or PR merge.
