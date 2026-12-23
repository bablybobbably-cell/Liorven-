-- LIORVEN global football passport foundation
-- Additive only: no existing rows are deleted or rewritten.
-- All new records remain inaccessible to anon/authenticated until dedicated
-- owner/organization/platform RPCs and policies are reviewed and shipped.

begin;

alter table public.player_records
  add column if not exists public_passport_slug text,
  add column if not exists public_passport_enabled boolean not null default false,
  add column if not exists public_passport_consent_at timestamptz,
  add column if not exists verified_passport_status text not null default 'not_requested',
  add column if not exists verified_passport_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_records'::regclass
      and conname = 'player_records_verified_passport_status_check'
  ) then
    alter table public.player_records
      add constraint player_records_verified_passport_status_check
      check (verified_passport_status in
        ('not_requested','requested','under_review','verified','rejected','suspended'));
  end if;
end $;

-- Keep public visibility and verification states internally consistent.
do $
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_records'::regclass
      and conname = 'player_records_public_passport_consent_check'
  ) then
    alter table public.player_records
      add constraint player_records_public_passport_consent_check
      check (not public_passport_enabled or public_passport_consent_at is not null);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_records'::regclass
      and conname = 'player_records_verified_passport_timestamp_check'
  ) then
    alter table public.player_records
      add constraint player_records_verified_passport_timestamp_check
      check (verified_passport_status <> 'verified' or verified_passport_at is not null);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.player_records'::regclass
      and conname = 'player_records_public_passport_slug_format_check'
  ) then
    alter table public.player_records
      add constraint player_records_public_passport_slug_format_check
      check (public_passport_slug is null or
        (char_length(public_passport_slug) between 3 and 80 and
         public_passport_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*
  on public.player_records(public_passport_slug)
  where public_passport_slug is not null;

create table if not exists public.player_passport_verifications (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete restrict,
  submitted_by uuid not null references auth.users(id) on delete restrict,
  reviewed_by uuid references auth.users(id) on delete set null,
  status text not null default 'submitted'
    check (status in ('submitted','under_review','verified','rejected','revoked')),
  evidence jsonb not null default '[]'::jsonb,
  review_reason text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists player_passport_verifications_player_idx
  on public.player_passport_verifications(player_user_id, created_at desc);
create index if not exists player_passport_verifications_org_idx
  on public.player_passport_verifications(organization_id, status);

create table if not exists public.club_opportunities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  created_by uuid not null references auth.users(id) on delete restrict,
  title text not null,
  description text,
  playing_position text not null,
  min_birth_date date,
  max_birth_date date,
  country_code char(2),
  preferred_foot text check (preferred_foot in ('right','left','both')),
  criteria jsonb not null default '{}'::jsonb,
  status text not null default 'draft'
    check (status in ('draft','published','paused','closed','cancelled')),
  published_at timestamptz,
  closes_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (min_birth_date is null or max_birth_date is null or min_birth_date <= max_birth_date)
);
create index if not exists club_opportunities_search_idx
  on public.club_opportunities(status, playing_position, published_at desc);
create index if not exists club_opportunities_org_idx
  on public.club_opportunities(organization_id, created_at desc);

create table if not exists public.opportunity_applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.club_opportunities(id) on delete cascade,
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  submitted_by uuid not null references auth.users(id) on delete restrict,
  status text not null default 'submitted'
    check (status in ('submitted','shortlisted','invited','trial_scheduled','accepted','rejected','withdrawn')),
  message text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  unique(opportunity_id, player_user_id)
);
create index if not exists opportunity_applications_player_idx
  on public.opportunity_applications(player_user_id, submitted_at desc);

create table if not exists public.agent_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  country_code char(2),
  license_issuer text,
  license_reference text,
  license_expires_at date,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected','suspended','expired')),
  verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_agent_relationships (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  agent_user_id uuid not null references public.agent_profiles(user_id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending','active','ended','revoked')),
  consent_record jsonb not null default '{}'::jsonb,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);
create index if not exists player_agent_relationships_player_idx
  on public.player_agent_relationships(player_user_id, status);
create index if not exists player_agent_relationships_agent_idx
  on public.player_agent_relationships(agent_user_id, status);

create table if not exists public.player_scouting_recommendations (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  opportunity_id uuid references public.club_opportunities(id) on delete cascade,
  generated_by text not null default 'platform_ai'
    check (generated_by in ('platform_ai','authorized_scout','platform_admin')),
  match_score numeric(5,2) check (match_score between 0 and 100),
  match_reasons jsonb not null default '[]'::jsonb,
  comparison_snapshot jsonb not null default '{}'::jsonb,
  status text not null default 'pending'
    check (status in ('pending','shown_to_player','accepted','dismissed','expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
create index if not exists player_scouting_recommendations_player_idx
  on public.player_scouting_recommendations(player_user_id, created_at desc);

create table if not exists public.player_video_analysis_jobs (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  media_asset_id uuid references public.media_assets(id) on delete set null,
  submitted_by uuid not null references auth.users(id) on delete restrict,
  status text not null default 'queued'
    check (status in ('queued','processing','awaiting_player_review','approved','rejected','failed')),
  analysis_result jsonb,
  player_feedback text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists player_video_analysis_jobs_player_idx
  on public.player_video_analysis_jobs(player_user_id, created_at desc);

create table if not exists public.player_progress_entries (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  recorded_by uuid not null references auth.users(id) on delete restrict,
  source_type text not null
    check (source_type in ('verified_test','coach_evaluation','match_stats','video_analysis','academy_assessment','self_report')),
  source_id uuid,
  metrics jsonb not null default '{}'::jsonb,
  notes text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','pending','verified','rejected')),
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists player_progress_entries_player_idx
  on public.player_progress_entries(player_user_id, recorded_at desc);

create table if not exists public.academy_learning_programs (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  playing_position text,
  age_min smallint,
  age_max smallint,
  language_code text not null default 'ar'
    check (language_code in ('ar','en','fr','es','de','it','pt','tr','ru','zh')),
  status text not null default 'draft'
    check (status in ('draft','published','archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (age_min is null or age_max is null or age_min <= age_max)
);

create table if not exists public.academy_learning_units (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.academy_learning_programs(id) on delete cascade,
  title jsonb not null,
  content jsonb not null default '{}'::jsonb,
  media_asset_id uuid references public.media_assets(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists academy_learning_units_program_idx
  on public.academy_learning_units(program_id, sort_order);

create table if not exists public.academy_learning_enrollments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.academy_learning_programs(id) on delete cascade,
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  status text not null default 'active'
    check (status in ('active','completed','paused','withdrawn')),
  progress_percent numeric(5,2) not null default 0
    check (progress_percent between 0 and 100),
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(program_id, player_user_id)
);
create index if not exists academy_learning_enrollments_player_idx
  on public.academy_learning_enrollments(player_user_id, status);

create table if not exists public.academy_learning_assessments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.academy_learning_programs(id) on delete cascade,
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  assessment_type text not null
    check (assessment_type in ('quiz','practical_test','coach_review')),
  result jsonb not null default '{}'::jsonb,
  score numeric(5,2) check (score between 0 and 100),
  assessed_by uuid references auth.users(id) on delete set null,
  assessed_at timestamptz not null default now()
);
create index if not exists academy_learning_assessments_player_idx
  on public.academy_learning_assessments(player_user_id, assessed_at desc);

create table if not exists public.player_passport_activity (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  activity_type text not null
    check (activity_type in ('profile_view','opportunity_match','club_interest','agent_interest','share')),
  viewer_user_id uuid references auth.users(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);
create index if not exists player_passport_activity_player_idx
  on public.player_passport_activity(player_user_id, occurred_at desc);

-- Private-by-default foundation. No direct client table access is granted.
-- Dedicated RPCs/policies will be added only after authorization logic is tested.
do $$
declare
  t text;
begin
  foreach t in array array[
    'player_passport_verifications',
    'club_opportunities',
    'opportunity_applications',
    'agent_profiles',
    'player_agent_relationships',
    'player_scouting_recommendations',
    'player_video_analysis_jobs',
    'player_progress_entries',
    'academy_learning_programs',
    'academy_learning_units',
    'academy_learning_enrollments',
    'academy_learning_assessments',
    'player_passport_activity'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
  end loop;
end $$;

comment on column public.player_records.public_passport_enabled is
  'Explicit player/guardian consent required before any public passport rendering.';
comment on column public.player_records.verified_passport_status is
  'Separate verification state; self-registration never grants verified status.';

commit;
));
  end if;
end $;

create unique index if not exists player_records_public_passport_slug_uidx
  on public.player_records(public_passport_slug)
  where public_passport_slug is not null;

create table if not exists public.player_passport_verifications (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete restrict,
  submitted_by uuid not null references auth.users(id) on delete restrict,
  reviewed_by uuid references auth.users(id) on delete set null,
  status text not null default 'submitted'
    check (status in ('submitted','under_review','verified','rejected','revoked')),
  evidence jsonb not null default '[]'::jsonb,
  review_reason text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists player_passport_verifications_player_idx
  on public.player_passport_verifications(player_user_id, created_at desc);
create index if not exists player_passport_verifications_org_idx
  on public.player_passport_verifications(organization_id, status);

create table if not exists public.club_opportunities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  created_by uuid not null references auth.users(id) on delete restrict,
  title text not null,
  description text,
  playing_position text not null,
  min_birth_date date,
  max_birth_date date,
  country_code char(2),
  preferred_foot text check (preferred_foot in ('right','left','both')),
  criteria jsonb not null default '{}'::jsonb,
  status text not null default 'draft'
    check (status in ('draft','published','paused','closed','cancelled')),
  published_at timestamptz,
  closes_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (min_birth_date is null or max_birth_date is null or min_birth_date <= max_birth_date)
);
create index if not exists club_opportunities_search_idx
  on public.club_opportunities(status, playing_position, published_at desc);
create index if not exists club_opportunities_org_idx
  on public.club_opportunities(organization_id, created_at desc);

create table if not exists public.opportunity_applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.club_opportunities(id) on delete cascade,
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  submitted_by uuid not null references auth.users(id) on delete restrict,
  status text not null default 'submitted'
    check (status in ('submitted','shortlisted','invited','trial_scheduled','accepted','rejected','withdrawn')),
  message text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  unique(opportunity_id, player_user_id)
);
create index if not exists opportunity_applications_player_idx
  on public.opportunity_applications(player_user_id, submitted_at desc);

create table if not exists public.agent_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  country_code char(2),
  license_issuer text,
  license_reference text,
  license_expires_at date,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected','suspended','expired')),
  verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_agent_relationships (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  agent_user_id uuid not null references public.agent_profiles(user_id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending','active','ended','revoked')),
  consent_record jsonb not null default '{}'::jsonb,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);
create index if not exists player_agent_relationships_player_idx
  on public.player_agent_relationships(player_user_id, status);
create index if not exists player_agent_relationships_agent_idx
  on public.player_agent_relationships(agent_user_id, status);

create table if not exists public.player_scouting_recommendations (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  opportunity_id uuid references public.club_opportunities(id) on delete cascade,
  generated_by text not null default 'platform_ai'
    check (generated_by in ('platform_ai','authorized_scout','platform_admin')),
  match_score numeric(5,2) check (match_score between 0 and 100),
  match_reasons jsonb not null default '[]'::jsonb,
  comparison_snapshot jsonb not null default '{}'::jsonb,
  status text not null default 'pending'
    check (status in ('pending','shown_to_player','accepted','dismissed','expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
create index if not exists player_scouting_recommendations_player_idx
  on public.player_scouting_recommendations(player_user_id, created_at desc);

create table if not exists public.player_video_analysis_jobs (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  media_asset_id uuid references public.media_assets(id) on delete set null,
  submitted_by uuid not null references auth.users(id) on delete restrict,
  status text not null default 'queued'
    check (status in ('queued','processing','awaiting_player_review','approved','rejected','failed')),
  analysis_result jsonb,
  player_feedback text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists player_video_analysis_jobs_player_idx
  on public.player_video_analysis_jobs(player_user_id, created_at desc);

create table if not exists public.player_progress_entries (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  recorded_by uuid not null references auth.users(id) on delete restrict,
  source_type text not null
    check (source_type in ('verified_test','coach_evaluation','match_stats','video_analysis','academy_assessment','self_report')),
  source_id uuid,
  metrics jsonb not null default '{}'::jsonb,
  notes text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','pending','verified','rejected')),
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists player_progress_entries_player_idx
  on public.player_progress_entries(player_user_id, recorded_at desc);

create table if not exists public.academy_learning_programs (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  playing_position text,
  age_min smallint,
  age_max smallint,
  language_code text not null default 'ar'
    check (language_code in ('ar','en','fr','es','de','it','pt','tr','ru','zh')),
  status text not null default 'draft'
    check (status in ('draft','published','archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (age_min is null or age_max is null or age_min <= age_max)
);

create table if not exists public.academy_learning_units (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.academy_learning_programs(id) on delete cascade,
  title jsonb not null,
  content jsonb not null default '{}'::jsonb,
  media_asset_id uuid references public.media_assets(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists academy_learning_units_program_idx
  on public.academy_learning_units(program_id, sort_order);

create table if not exists public.academy_learning_enrollments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.academy_learning_programs(id) on delete cascade,
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  status text not null default 'active'
    check (status in ('active','completed','paused','withdrawn')),
  progress_percent numeric(5,2) not null default 0
    check (progress_percent between 0 and 100),
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(program_id, player_user_id)
);
create index if not exists academy_learning_enrollments_player_idx
  on public.academy_learning_enrollments(player_user_id, status);

create table if not exists public.academy_learning_assessments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.academy_learning_programs(id) on delete cascade,
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  assessment_type text not null
    check (assessment_type in ('quiz','practical_test','coach_review')),
  result jsonb not null default '{}'::jsonb,
  score numeric(5,2) check (score between 0 and 100),
  assessed_by uuid references auth.users(id) on delete set null,
  assessed_at timestamptz not null default now()
);
create index if not exists academy_learning_assessments_player_idx
  on public.academy_learning_assessments(player_user_id, assessed_at desc);

create table if not exists public.player_passport_activity (
  id uuid primary key default gen_random_uuid(),
  player_user_id uuid not null references public.player_records(user_id) on delete cascade,
  activity_type text not null
    check (activity_type in ('profile_view','opportunity_match','club_interest','agent_interest','share')),
  viewer_user_id uuid references auth.users(id) on delete set null,
  organization_id uuid references public.organizations(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);
create index if not exists player_passport_activity_player_idx
  on public.player_passport_activity(player_user_id, occurred_at desc);

-- Private-by-default foundation. No direct client table access is granted.
-- Dedicated RPCs/policies will be added only after authorization logic is tested.
do $$
declare
  t text;
begin
  foreach t in array array[
    'player_passport_verifications',
    'club_opportunities',
    'opportunity_applications',
    'agent_profiles',
    'player_agent_relationships',
    'player_scouting_recommendations',
    'player_video_analysis_jobs',
    'player_progress_entries',
    'academy_learning_programs',
    'academy_learning_units',
    'academy_learning_enrollments',
    'academy_learning_assessments',
    'player_passport_activity'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon, authenticated', t);
  end loop;
end $$;

comment on column public.player_records.public_passport_enabled is
  'Explicit player/guardian consent required before any public passport rendering.';
comment on column public.player_records.verified_passport_status is
  'Separate verification state; self-registration never grants verified status.';

commit;
