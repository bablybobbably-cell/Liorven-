# LIORVEN Academy — Training Progress Storage Proposal

Status: **Draft only. Not applied to Supabase.**

## Purpose

Persist completion of the Academy's 14 basic lessons against the player's existing LIORVEN Auth account. The row owner is the existing `auth.users.id`; no second player, profile, or passport record is created.

## Proposed table

```sql
create table public.player_training_progress (
  player_user_id uuid not null references auth.users(id) on delete cascade,
  lesson_code text not null
    check (char_length(lesson_code) between 1 and 80),
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (player_user_id, lesson_code)
);

alter table public.player_training_progress enable row level security;

revoke all on table public.player_training_progress from anon, authenticated;
grant select, insert, update, delete
  on table public.player_training_progress to authenticated;

create policy "players_read_own_training_progress"
  on public.player_training_progress
  for select to authenticated
  using ((select auth.uid()) = player_user_id);

create policy "players_insert_own_training_progress"
  on public.player_training_progress
  for insert to authenticated
  with check ((select auth.uid()) = player_user_id);

create policy "players_update_own_training_progress"
  on public.player_training_progress
  for update to authenticated
  using ((select auth.uid()) = player_user_id)
  with check ((select auth.uid()) = player_user_id);

create policy "players_delete_own_training_progress"
  on public.player_training_progress
  for delete to authenticated
  using ((select auth.uid()) = player_user_id);
```

## Access boundaries

- A player can read and change only their own completion rows.
- Anonymous users receive no table privileges.
- No direct guardian, coach, scout, public-passport, or organization access is granted in this first basic version.
- Guardian access must be added only after the platform's legal-majority and effective-consent rules are implemented and tested. Do not infer adult status from a universal fixed age.
- No admin/service-role client key is used in the browser.

## Application contract

- Stable lesson codes: `ball-control`, `passing-receiving`, `dribbling-direction`, `shooting-basics`, `scan-before-receive`, `move-after-pass`, `space-positioning`, `warm-up`, `agility-basics`, `cool-down`, `goalkeeper-basics`, `defender-basics`, `midfielder-basics`, `forward-basics`.
- The UI reads rows filtered by the signed-in `player_user_id`.
- Completion uses an upsert on `(player_user_id, lesson_code)`; undoing completion deletes only that player's row.
- Local browser progress is retained as a fallback if the table is not yet present or the network is unavailable.
- Cloud progress and local progress are merged on first successful sync; this first version does not treat lesson completion as an independently verified athletic test or a certificate.

## Release checks required before applying

1. Reconcile this additive change with the actual Supabase migration history; the current application branch does not contain a tracked baseline migration chain.
2. Apply only to an isolated test database first.
3. Add pgTAP tests proving player A cannot read, insert, update, or delete player B's rows; anon has no access; the owner can perform intended operations.
4. Verify upsert behavior with RLS and the exact authenticated grants.
5. Test sign-in, sign-out, account switching, offline mode, duplicate completion, undo, and refresh in a browser.
6. Only after review and explicit approval, prepare and apply a migration. No production schema change is authorized by this proposal.
