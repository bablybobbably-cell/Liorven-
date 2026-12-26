# LIORVEN — Live Schema Audit for Coach Media Requests

Audit date: 2026-12-26
Target: Supabase project `fclcbmcwiljtlbrmmfei`
Purpose: establish the real authorization and storage boundaries before implementing coach-originated filming and AI-edit requests.

This document records read-only metadata inspection. No database object, row, policy, storage object, or permission was changed.

## 1. Verified existing structures

### Organization and coach records

- `public.organization_members` has `organization_id`, `user_id`, `role`, and `status`. Its current read policy allows an authenticated user to read only their own membership rows.
- `public.coaches` currently has `id`, `organization_id`, `full_name`, `specialty`, and timestamps. It has **no `user_id` column and no direct account-link field**.
- `public.teams` has `id`, `organization_id`, `name`, `branch_id`, `age_group`, and `sport_id`.
- `public.account_roles` supports a `coach` role code, but it does not by itself identify which row in `public.coaches` belongs to that account.

### Existing photographer tables

- `public.platform_photographers` contains the photographer's `user_id`, approval `status`, profile/contact details and location.
- `public.platform_photo_requests` is currently match-shaped: `team_name`, `venue`, `city`, `match_date`, `match_time`, `service`, `notes`, assignment and photographer response, delivery status, and `delivery_files`.
- The existing table does not identify the authenticated coach who requested the job, distinguish a training-session brief from a match, or record an AI-edit authorization and its source/output scope.

## 2. Verified access policies

- `platform_photographers`: owner-only management; a photographer can read only their own linked profile.
- `platform_photo_requests`: owner-only all-operation policy; an assigned approved photographer can read their assigned requests. There is no coach request/read policy.
- `coaches`: organization members can read records in their organization. Organization write access is limited by the existing helper to `platform_owner` and `org_admin`; an ordinary `coach` membership is not granted organization write access.
- `organization_members`: self-read only.

The current helper `private.has_organization_access(organization_id, p_write)` validates active membership and active organization. With `p_write=true`, it allows only `platform_owner` and `org_admin`. It must not be reused as if it authorized an ordinary coach to create media requests.

## 3. Existing photographer workflow that must be preserved

Current server-side functions include:

- `get_my_photographer_profile()`
- `get_my_photographer_requests()`
- `respond_to_photographer_request(uuid,text)`
- `attach_photographer_delivery_files(uuid,jsonb)`
- `link_photographer_account_by_email(uuid,text)`

The inspected photographer RPCs are `SECURITY DEFINER`, deny `anon` execution, and grant execution to authenticated users. Their function bodies check the authenticated photographer identity and assignment for photographer actions. Owner account linking checks `private.is_platform_owner()`.

The existing private storage path is `photographers/{request_id}/...`. The inspected storage policies limit photographer uploads to an approved photographer assigned to the request who accepted it, and limit reads to the owner or the photographer linked to that request.

Do not broaden these policies or reuse this folder for coach-owned source media or AI outputs.

## 4. Required identity bridge before coach UI

The main blocker is that a coach login is represented by an active organization membership, while the coach profile row is not linked to that login. A client-provided `coach_id` is therefore not sufficient proof that the caller owns that coach profile.

Before a coach can submit a request, introduce an owner-managed account-to-coach link with these properties:

- one verified LIORVEN account maps to the intended coach profile; the mapping is scoped to the same organization;
- linking/unlinking is owner-only and audited;
- a request RPC derives the caller from `auth.uid()`, verifies an active `organization_members` row with role `coach` (or a specifically approved manager role), verifies the active mapping, and derives `organization_id` and `coach_id` server-side;
- the client cannot submit for another coach, organization, or team;
- the team must belong to the same organization as the linked coach profile.

Do not silently match coaches by name or email text entered in the request form. The owner must explicitly verify the account-to-profile link.

## 5. New request model — separate from match-only photographer requests

Create dedicated coach-originated request records rather than overloading `platform_photo_requests`.

Minimum request fields:
- authenticated requester user ID;
- verified coach profile and organization references;
- optional team reference validated within that organization;
- type: `match_coverage`, `training_coverage`, or `ai_edit_request`;
- structured event/session date, time, venue, opponent or training brief as appropriate;
- requested outcome and destination;
- owner-controlled status, assigned approved photographer (for filming only), owner decision and timestamps.

Keep append-only request events for submission, clarification, approval/decline, assignment, photographer response, upload, AI authorization/start/result, quality review, private delivery, publication approval, and cancellation.

Keep source assets and AI outputs in request-scoped private storage. Store asset metadata in rows, not client-editable JSON as an authorization source. Publication permission must be separately verified and recorded; a coach request or upload does not grant it.

## 6. Required server-side operations

Public API wrappers may be used only with explicit grants to `authenticated`, revoked from `PUBLIC` and `anon`, and strict actor checks. Privileged implementation helpers belong in a non-exposed schema. Do not grant broad table writes to coaches or photographers.

Required operations:
1. `submit_coach_media_request`: authenticated linked coach only; derive actor, coach and organization; validate team ownership and request type; create request plus event atomically.
2. `list_my_coach_media_requests`: return only the caller's linked coach requests and safe status/output metadata.
3. Owner-only review/clarification/decline/assignment action with a legal state transition and append-only event.
4. Photographer response action that verifies approved photographer assignment and allowed request state.
5. Owner-only AI authorization action that freezes the approved source list, processing brief, destination and permission checks before any provider call.
6. Owner-only quality approval, private delivery, delivery revocation and separate publication approval.

For AI-edit requests, the provider must not be called until a provider, retention/privacy settings, cost controls and output handling have been explicitly approved. No provider is currently wired.

## 7. Activation gates

Do not add an active coach request form or enable any public publishing until all are true:

- the coach account/profile link exists and is owner-verified;
- dedicated request tables and append-only events are created with RLS;
- direct authenticated table writes are denied;
- every public RPC has exact grants and actor checks;
- coach, photographer, owner, player and guardian negative-access tests pass;
- storage paths and policies are request-scoped and private;
- capture/processing/delivery/publication permissions are independently represented;
- the owner review queue and audit trail are available.

The current live database was inspected only. This audit does not authorize applying a migration, changing existing RLS, changing storage policies, connecting an AI provider, or deploying the feature.
