# Player club/academy affiliation cardinality — migration proposal

Date: 2026-12-26  
Target branch: `liorven-e-academy-v1`  
Status: **proposal only — not executed**

## Approved product rule

- One canonical player account and one `player_records.user_id` per player.
- A player may have **zero or one active club affiliation** across LIORVEN.
- A player may have **multiple active academy affiliations** at the same time.
- One active club affiliation may coexist with multiple active academy affiliations.
- Adding or ending an academy affiliation never ends or changes the player's club or other academy affiliations.
- Joining a second club while another active club affiliation exists is a club-transfer request, not a second simultaneous club membership. Only the platform owner may approve the transfer; the old affiliation is ended and retained as history.
- Club and academy registration/subscription on LIORVEN is free. Optional paid LIORVEN services requested by players are a separate commercial flow.

## Verified schema baseline

The read-only schema audit on 2026-12-26 confirmed:
- `player_affiliations` stores `player_user_id`, `organization_id`, `academy_id`, `entity_type`, and `status`.
- `entity_type` supports `club` and `academy`; active/ended affiliation states exist.
- An existing partial unique index prevents duplicate active affiliations for the same player and same club organization.
- An existing partial unique index prevents duplicate active affiliations for the same player and same academy.
- Those indexes do **not** enforce one active club globally across different club organizations.
- Existing same-organization composite relationship constraints must remain unchanged.

Stop and re-audit if the staging schema differs.

## Preflight — isolated staging only

Find players who currently have more than one active club affiliation:

```sql
select player_user_id,
       count(*) as active_club_count,
       array_agg(organization_id order by organization_id) as club_organization_ids
from public.player_affiliations
where entity_type = 'club'
  and status = 'active'
group by player_user_id
having count(*) > 1;
```

Expected result before adding the index: **zero rows**. If rows exist, stop. Do not automatically end, delete, or transfer any affiliation. The platform owner must resolve each conflict with the relevant player/guardian authorization and preserve history.

Confirm that multiple active academy affiliations remain possible and that duplicates within one academy are absent:

```sql
select player_user_id, academy_id, count(*) as active_count
from public.player_affiliations
where entity_type = 'academy'
  and status = 'active'
group by player_user_id, academy_id
having count(*) > 1;
```

Expected result: zero rows.

## Proposed constraint migration

Run only after preflight and manual conflict resolution in an isolated staging clone:

```sql
begin;

create unique index player_affiliations_one_active_club_per_player_idx
  on public.player_affiliations (player_user_id)
  where entity_type = 'club'
    and status = 'active';

commit;
```

This index enforces at most one active club affiliation per canonical player, including concurrent owner-approved link requests. It does not constrain academy affiliations. Preserve the existing per-organization club and per-academy indexes unless a separate review proves one is redundant and safe to remove.

The owner approval RPC must still:
1. Derive the actor from the authenticated session and verify platform-owner authority server-side.
2. Lock the pending request and the player's active club affiliation rows.
3. For an academy addition, insert only the requested academy affiliation and leave all other affiliations untouched.
4. For a club addition, reject if another active club exists; for an approved club transfer, end the old club row with history preserved and insert the new club row atomically.
5. Validate organization/academy/branch/team scope and player/guardian authorization.
6. Append an immutable audit event.
7. Treat a unique-index conflict as a safe rejection; never silently replace an affiliation.

## Acceptance tests — staging

- A player can have one active club and one academy.
- A player can have one active club and several different active academies.
- Adding a second academy does not end the first academy or the club affiliation.
- Ending one academy does not affect other academy affiliations or the club affiliation.
- A second active club for the same player is rejected, even when it is a different club organization.
- An approved club transfer ends the previous club affiliation and adds the new one in one transaction, retaining the old row as history.
- Two concurrent club-link approvals cannot create two active club affiliations.
- Two concurrent requests for the same player and same academy cannot create duplicate active academy affiliations.
- No new auth account or duplicate `player_records` row is created.
- Non-owner users cannot approve, transfer, or mutate affiliations.
- Existing academy multi-membership and all same-organization foreign-key constraints remain intact.

## Rollback

If staging verification fails, drop only the new index:

```sql
drop index if exists public.player_affiliations_one_active_club_per_player_idx;
```

Do not reverse or delete affiliation rows as part of index rollback.

## Explicit non-completion

- This is a review proposal, not an applied migration.
- No live Supabase data, schema, RLS, grants, RPCs, or storage settings were changed.
- No staging database was created or tested.
- No UI, production deployment, or PR merge was performed.
