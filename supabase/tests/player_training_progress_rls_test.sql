-- LIORVEN digital academy: player_training_progress RLS regression tests.
-- Run only in an isolated local/test Supabase database AFTER the reviewed
-- player_training_progress schema and policies have been created.
-- Command: supabase test db
-- This file is a test, not a migration. It does not create or alter app tables.

begin;
select plan(18);

insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'academy-player-a@example.invalid'),
  ('22222222-2222-4222-8222-222222222222', 'academy-player-b@example.invalid');

-- Verify the table is actually protected and the grants are least-privilege.
select ok(
  (select relrowsecurity
   from pg_class
   where oid = 'public.player_training_progress'::regclass),
  'RLS is enabled on player_training_progress'
);
select ok(
  not has_table_privilege(
    'anon',
    'public.player_training_progress',
    'select,insert,update,delete'
  ),
  'anon has no data access privileges'
);
select ok(
  has_table_privilege(
    'authenticated',
    'public.player_training_progress',
    'select,insert,update,delete'
  ),
  'authenticated has only the CRUD grant set required by the feature'
);
select ok(
  not has_table_privilege(
    'authenticated',
    'public.player_training_progress',
    'truncate,references,trigger'
  ),
  'authenticated has no truncate, references, or trigger privileges'
);

-- Signed-out requests must be stopped by grants before any row policy.
set local role anon;
select throws_ok(
  $$select * from public.player_training_progress$$,
  '42501', null,
  'anon cannot read training progress'
);
select throws_ok(
  $$insert into public.player_training_progress (player_user_id, lesson_code)
    values ('11111111-1111-4111-8111-111111111111', 'ball-control')$$,
  '42501', null,
  'anon cannot insert training progress'
);
select throws_ok(
  $$update public.player_training_progress
    set completed_at = now()$$,
  '42501', null,
  'anon cannot update training progress'
);
select throws_ok(
  $$delete from public.player_training_progress$$,
  '42501', null,
  'anon cannot delete training progress'
);

-- Player A can create, read, and update only A's own lesson completion.
set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
select results_eq(
  $$insert into public.player_training_progress (player_user_id, lesson_code)
    values ('11111111-1111-4111-8111-111111111111', 'ball-control')
    returning lesson_code$$,
  array['ball-control'::text],
  'player A can create their own completion'
);
select results_eq(
  $$select lesson_code
    from public.player_training_progress
    where player_user_id = '11111111-1111-4111-8111-111111111111'$$,
  array['ball-control'::text],
  'player A can read their own completion'
);
select results_eq(
  $$update public.player_training_progress
    set completed_at = now()
    where player_user_id = '11111111-1111-4111-8111-111111111111'
      and lesson_code = 'ball-control'
    returning lesson_code$$,
  array['ball-control'::text],
  'player A can update their own completion'
);
select throws_ok(
  $$update public.player_training_progress
    set player_user_id = '22222222-2222-4222-8222-222222222222'
    where player_user_id = '11111111-1111-4111-8111-111111111111'
      and lesson_code = 'ball-control'$$,
  '42501', null,
  'player A cannot transfer a completion to player B'
);

-- Player B cannot read, create under A's identity, modify, or delete A's row.
set local request.jwt.claim.sub = '22222222-2222-4222-8222-222222222222';
select is(
  (select count(*) from public.player_training_progress)::bigint,
  0::bigint,
  'player B cannot read player A completion'
);
select throws_ok(
  $$insert into public.player_training_progress (player_user_id, lesson_code)
    values ('11111111-1111-4111-8111-111111111111', 'passing-receiving')$$,
  '42501', null,
  'player B cannot insert a completion for player A'
);
select is_empty(
  $$update public.player_training_progress
    set completed_at = now()
    where player_user_id = '11111111-1111-4111-8111-111111111111'
    returning lesson_code$$,
  'player B cannot update player A completion'
);
select is_empty(
  $$delete from public.player_training_progress
    where player_user_id = '11111111-1111-4111-8111-111111111111'
    returning lesson_code$$,
  'player B cannot delete player A completion'
);

-- Confirm the denied operations left A's row intact, then confirm A can delete it.
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
select results_eq(
  $select lesson_code
    from public.player_training_progress
    where player_user_id = '11111111-1111-4111-8111-111111111111'$,
  array['ball-control'::text],
  'player A completion remains intact after player B denial attempts'
);
select results_eq(
  $delete from public.player_training_progress
    where player_user_id = '11111111-1111-4111-8111-111111111111'
      and lesson_code = 'ball-control'
    returning lesson_code$,
  array['ball-control'::text],
  'player A can delete their own completion'
);

select * from finish();
rollback;
