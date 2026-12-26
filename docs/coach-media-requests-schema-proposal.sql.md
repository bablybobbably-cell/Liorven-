# LIORVEN — Coach Media Requests Schema Proposal (Not Applied)

Status: design-only SQL proposal for review. This is **not** a Supabase migration and has not been executed.
Target reviewed: Supabase project `fclcbmcwiljtlbrmmfei`, branch `liorven-e-academy-v1`.
Purpose: add the minimum isolated data model for owner-verified coach identity links and coach-originated match filming, training filming, and AI-edit requests.

## Safety boundary

- Do not paste this file into the live SQL editor or run it against production.
- No live database, RLS policy, Storage bucket, grant, row, or provider was changed while preparing this proposal.
- Existing `platform_photo_requests`, photographer RPCs, and `photographers/{request_id}/...` storage paths remain untouched.
- This proposal deliberately grants **no direct client table access**. Coach/owner/photographer actions must be implemented later through narrowly scoped server-side RPCs after separate review.
- No AI provider, payment gateway, public publishing, or paid service is included.

## Live-schema facts used

- `organization_members` supports active `coach` memberships and is unique on `(organization_id,user_id)`.
- `coaches` has no account/user link today.
- `teams` already has a unique key on `(id,organization_id)`.
- `coaches` has a primary key on `id`; the proposal adds a redundant-but-useful composite unique key so foreign keys can enforce that a coach, team, and request belong to the same organization.
- `private.has_organization_access(org_id,true)` authorizes platform owners and organization admins, not ordinary coaches. Do not use it to authorize coach submissions.
- Existing photographer storage and assignment permissions must not be broadened.

## Proposed SQL (review before any isolated test deployment)

```sql
begin;

-- Supports composite foreign keys that prevent cross-organization references.
alter table public.coaches
  add constraint coaches_id_organization_unique
  unique (id, organization_id);

-- A single active LIORVEN login may own a coach profile in an organization.
-- A coach profile has at most one active account link.
create table public.coach_account_links (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null,
  organization_id uuid not null,
  user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'active'
    check (status in ('active', 'revoked')),
  linked_by uuid not null references auth.users(id) on delete restrict,
  linked_at timestamptz not null default now(),
  revoked_by uuid references auth.users(id) on delete restrict,
  revoked_at timestamptz,
  constraint coach_account_links_coach_org_fk
    foreign key (coach_id, organization_id)
    references public.coaches(id, organization_id) on delete restrict,
  constraint coach_account_links_revocation_check
    check (
      (status = 'active' and revoked_by is null and revoked_at is null)
      or
      (status = 'revoked' and revoked_by is not null and revoked_at is not null)
    )
);

create unique index coach_account_links_one_active_profile_idx
  on public.coach_account_links (coach_id)
  where status = 'active';

create unique index coach_account_links_one_active_user_per_org_idx
  on public.coach_account_links (user_id, organization_id)
  where status = 'active';

create index coach_account_links_user_lookup_idx
  on public.coach_account_links (user_id, organization_id, status);

-- Append-only audit for owner-managed identity linking and unlinking.
create table public.coach_account_link_events (
  id uuid primary key default gen_random_uuid(),
  link_id uuid not null references public.coach_account_links(id) on delete restrict,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null check (action in ('linked', 'revoked', 'relinked')),
  event_details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(event_details) = 'object'),
  created_at timestamptz not null default now()
);

create index coach_account_link_events_link_time_idx
  on public.coach_account_link_events (link_id, created_at desc);

-- Dedicated request table: do not overload the match-only photographer table.
create table public.coach_media_requests (
  id uuid primary key default gen_random_uuid(),
  requester_user_id uuid not null references auth.users(id) on delete restrict,
  coach_id uuid not null,
  organization_id uuid not null,
  team_id uuid,
  request_type text not null
    check (request_type in ('match_coverage', 'training_coverage', 'ai_edit_request')),
  status text not null default 'submitted'
    check (status in (
      'draft', 'submitted', 'owner_review', 'clarification',
      'awaiting_manual_quote', 'awaiting_payment',
      'approved_for_assignment', 'photographer_assigned',
      'photographer_accepted', 'scheduled', 'filming',
      'private_upload', 'owner_review_delivery', 'coach_review',
      'owner_approved', 'source_and_consent_check', 'ai_processing',
      'owner_quality_review', 'private_delivery', 'completed',
      'declined', 'cancelled', 'blocked_consent',
      'photographer_unavailable', 'upload_failed', 'source_required',
      'processing_failed', 'rework_required', 'delivery_revoked'
    )),
  title text not null check (char_length(btrim(title)) between 2 and 180),
  event_at timestamptz,
  venue text,
  city text,
  opponent_or_competition text,
  requested_destination text not null default 'private_coach_review'
    check (requested_destination in (
      'private_coach_review', 'private_player_delivery', 'proposed_publication'
    )),
  request_brief jsonb not null default '{}'::jsonb
    check (
      jsonb_typeof(request_brief) = 'object'
      and octet_length(request_brief::text) <= 12000
    ),
  assigned_photographer_id uuid
    references public.platform_photographers(id) on delete restrict,
  owner_decision_by uuid references auth.users(id) on delete restrict,
  owner_decision_at timestamptz,
  manual_fee_amount numeric(12,2),
  manual_fee_currency text,
  manual_payment_confirmed_by uuid references auth.users(id) on delete restrict,
  manual_payment_confirmed_at timestamptz,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coach_media_requests_coach_org_fk
    foreign key (coach_id, organization_id)
    references public.coaches(id, organization_id) on delete restrict,
  constraint coach_media_requests_team_org_fk
    foreign key (team_id, organization_id)
    references public.teams(id, organization_id) on delete restrict,
  constraint coach_media_requests_manual_payment_pair_check
    check (
      (manual_payment_confirmed_by is null and manual_payment_confirmed_at is null)
      or
      (manual_payment_confirmed_by is not null and manual_payment_confirmed_at is not null)
    ),
  constraint coach_media_requests_manual_fee_check
    check (
      manual_fee_amount is null
      or (manual_fee_amount >= 0 and manual_fee_currency is not null)
    )
);

create index coach_media_requests_owner_queue_idx
  on public.coach_media_requests (status, created_at desc);

create index coach_media_requests_coach_history_idx
  on public.coach_media_requests (requester_user_id, created_at desc);

create index coach_media_requests_org_team_idx
  on public.coach_media_requests (organization_id, team_id, created_at desc);

-- Append-only request timeline. Payloads must not contain private contact details,
-- credentials, raw consent documents, or unrestricted player data.
create table public.coach_media_request_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null
    references public.coach_media_requests(id) on delete restrict,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_kind text not null
    check (actor_kind in ('coach', 'platform_owner', 'photographer', 'system')),
  action text not null
    check (char_length(btrim(action)) between 2 and 80),
  from_status text,
  to_status text,
  event_details jsonb not null default '{}'::jsonb
    check (
      jsonb_typeof(event_details) = 'object'
      and octet_length(event_details::text) <= 8000
    ),
  created_at timestamptz not null default now()
);

create index coach_media_request_events_request_time_idx
  on public.coach_media_request_events (request_id, created_at);

-- Asset metadata only. Actual source/output bytes stay in a new, separately
-- reviewed private Storage design; never use the existing photographers path.
create table public.coach_media_assets (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null
    references public.coach_media_requests(id) on delete restrict,
  asset_kind text not null check (asset_kind in ('source', 'working', 'output')),
  uploaded_by uuid references auth.users(id) on delete set null,
  storage_object_path text not null unique,
  content_type text not null,
  byte_size bigint not null check (byte_size > 0),
  sha256_hex text check (sha256_hex is null or sha256_hex ~ '^[0-9a-f]{64}$'),
  review_status text not null default 'pending'
    check (review_status in ('pending', 'approved', 'rejected', 'quarantined', 'recalled')),
  created_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id) on delete restrict,
  reviewed_at timestamptz
);

create index coach_media_assets_request_idx
  on public.coach_media_assets (request_id, asset_kind, created_at);

-- Separate, auditable permission records. A UI checkbox alone is not proof.
-- The future RPC must validate the player against canonical player_records and
-- validate guardian authority before recording a verified permission.
create table public.coach_media_permissions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null
    references public.coach_media_requests(id) on delete restrict,
  player_user_id uuid not null references auth.users(id) on delete restrict,
  permission_scope text not null
    check (permission_scope in (
      'capture', 'ai_processing', 'private_delivery', 'publication'
    )),
  permission_status text not null
    check (permission_status in ('pending', 'verified', 'withdrawn', 'rejected')),
  verified_by uuid references auth.users(id) on delete restrict,
  verified_at timestamptz,
  withdrawn_at timestamptz,
  evidence_storage_path text,
  evidence_details jsonb not null default '{}'::jsonb
    check (
      jsonb_typeof(evidence_details) = 'object'
      and octet_length(evidence_details::text) <= 4000
    ),
  created_at timestamptz not null default now(),
  constraint coach_media_permissions_verified_check
    check (
      (permission_status = 'verified' and verified_by is not null and verified_at is not null)
      or permission_status <> 'verified'
    )
);

create index coach_media_permissions_request_scope_idx
  on public.coach_media_permissions (request_id, permission_scope, permission_status);

-- Every table in public is RLS-enabled and inaccessible directly to client roles.
alter table public.coach_account_links enable row level security;
alter table public.coach_account_link_events enable row level security;
alter table public.coach_media_requests enable row level security;
alter table public.coach_media_request_events enable row level security;
alter table public.coach_media_assets enable row level security;
alter table public.coach_media_permissions enable row level security;

revoke all privileges on table
  public.coach_account_links,
  public.coach_account_link_events,
  public.coach_media_requests,
  public.coach_media_request_events,
  public.coach_media_assets,
  public.coach_media_permissions
from public, anon, authenticated;

-- Prevent mutation of audit timelines even if a later privileged function
-- accidentally attempts UPDATE or DELETE.
create or replace function private.reject_coach_media_audit_mutation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  raise exception 'Audit records are append-only';
end;
$function$;

create trigger coach_account_link_events_append_only
before update or delete on public.coach_account_link_events
for each row execute function private.reject_coach_media_audit_mutation();

create trigger coach_media_request_events_append_only
before update or delete on public.coach_media_request_events
for each row execute function private.reject_coach_media_audit_mutation();

-- Block TRUNCATE as well; the row-level triggers above cover UPDATE/DELETE.
create trigger coach_account_link_events_no_truncate
before truncate on public.coach_account_link_events
for each statement execute function private.reject_coach_media_audit_mutation();

create trigger coach_media_request_events_no_truncate
before truncate on public.coach_media_request_events
for each statement execute function private.reject_coach_media_audit_mutation();

revoke execute on function private.reject_coach_media_audit_mutation()
  from public, anon, authenticated;

commit;
```

## Required server-side layer before activation

This schema alone is not an active feature. Implement and test these narrow operations separately:

1. **Owner link/unlink**: verify `private.is_platform_owner()`; verify coach and organization match; verify the target account has an active `organization_members` row with role `coach`; create/revoke the link and append an audit event atomically.
2. **Coach submit/list**: derive caller only from `auth.uid()`; require active coach membership in the same active organization; resolve exactly one active coach link; ignore any client-supplied requester, coach, or organization identity; validate the optional team through the composite FK.
3. **Owner review**: owner-only legal state transitions; set assignment, manual quote/payment confirmation, AI authorization, quality approval, private delivery, revocation and publication decisions server-side only.
4. **Photographer**: approved linked photographer can access only assigned filming requests and approved source/delivery scope. Do not reuse existing photographer upload RPCs without a separate security review.
5. **Consent**: validate canonical player identity and current guardian authority; missing, withdrawn or unverified permission blocks the relevant capture, processing, delivery or publication step.
6. **Storage**: design a distinct private request-scoped bucket/path and policies. Do not modify `liorven-media` policies or use `photographers/{request_id}/...`.
7. **RPC security**: any public RPC wrapper must have a fixed empty search path, explicit actor checks, explicit `REVOKE EXECUTE FROM PUBLIC, anon`, and only the minimum `GRANT EXECUTE TO authenticated`. Internal helpers stay in a non-exposed schema. Never rely on `user_metadata` for authorization.

## Required negative tests before activation

- Unlinked coach cannot submit or list requests.
- Coach A cannot submit/list/read Coach B's requests.
- Coach in Organization A cannot reference a coach or team from Organization B.
- Pending, suspended, or inactive membership cannot submit.
- Coach cannot link/unlink accounts, assign photographers, approve AI processing, confirm payment, approve delivery, revoke delivery, or publish.
- Photographer cannot access unassigned requests, source assets outside the assignment, or owner-only notes.
- Player/guardian cannot access coach request records unless a separate, explicit private-delivery permission exists.
- Missing, withdrawn, disputed, or unverified consent blocks the relevant operation.
- Direct REST table reads/writes by `anon` and `authenticated` fail.
- Audit event UPDATE/DELETE fails, including through privileged code.
- Failed upload or AI job cannot transition the request to completed.
- Existing photographer RPCs and existing storage policies remain unchanged.

## Open review points (must be resolved before generating an executable migration)

- Confirm whether each coach profile should have only one active LIORVEN account globally (this proposal enforces one per coach row).
- Confirm the retention/deletion policy for audit and permission evidence.
- Confirm whether player delivery requires both the coach request and a separate player/guardian acceptance step.
- Choose and approve any AI provider, data-retention terms, training-use settings, and cost controls before adding processing integration.

**Current state:** proposal only. No schema or migration has been applied; no tests have been run against these proposed tables.
