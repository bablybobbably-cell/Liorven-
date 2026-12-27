-- LIORVEN MEDICAL & RECOVERY: verified centers directory
-- Applied directly to the linked Supabase project on 2026-12-27.
-- Idempotent so this migration can also be replayed by the migration runner.

create table if not exists public.platform_medical_centers (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete restrict,
  center_name text not null check (char_length(btrim(center_name)) between 2 and 180),
  country text not null check (char_length(btrim(country)) between 2 and 100),
  governorate text,
  city text not null check (char_length(btrim(city)) between 2 and 100),
  address text,
  map_url text,
  contact_phone text,
  contact_email text,
  website_url text,
  opening_hours jsonb not null default '{}'::jsonb,
  photo_paths text[] not null default '{}',
  specialties text[] not null default '{}',
  services text[] not null default '{}',
  booking_methods text[] not null default '{}',
  remote_consultations boolean not null default false,
  languages text[] not null default '{}',
  verification_status text not null default 'pending'
    check (verification_status in ('pending','under_review','verified','rejected','suspended')),
  verification_notes text,
  verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint medical_center_publication_requires_verification
    check (is_published = false or verification_status = 'verified')
);

create index if not exists platform_medical_centers_directory_idx
  on public.platform_medical_centers (country, city, verification_status, is_published);

create table if not exists public.platform_medical_center_specialists (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.platform_medical_centers(id) on delete cascade,
  physiotherapist_profile_id uuid not null references public.platform_physiotherapist_profiles(id) on delete cascade,
  employment_label text,
  created_at timestamptz not null default now(),
  unique(center_id, physiotherapist_profile_id)
);

create index if not exists platform_medical_center_specialists_center_idx
  on public.platform_medical_center_specialists(center_id);

alter table public.platform_medical_centers enable row level security;
alter table public.platform_medical_center_specialists enable row level security;

drop policy if exists medical_centers_public_verified_read on public.platform_medical_centers;
create policy medical_centers_public_verified_read
on public.platform_medical_centers for select
to anon, authenticated
using (verification_status = 'verified' and is_published = true);

drop policy if exists medical_centers_owner_all on public.platform_medical_centers;
create policy medical_centers_owner_all
on public.platform_medical_centers for all
to authenticated
using (private.is_platform_owner())
with check (private.is_platform_owner());

drop policy if exists medical_centers_creator_insert on public.platform_medical_centers;
create policy medical_centers_creator_insert
on public.platform_medical_centers for insert
to authenticated
with check (
  created_by = auth.uid()
  and verification_status = 'pending'
  and is_published = false
  and verified_at is null
  and verified_by is null
);

drop policy if exists medical_centers_creator_update_pending on public.platform_medical_centers;
create policy medical_centers_creator_update_pending
on public.platform_medical_centers for update
to authenticated
using (created_by = auth.uid() and verification_status in ('pending','rejected') and is_published = false)
with check (
  created_by = auth.uid()
  and verification_status in ('pending','rejected')
  and is_published = false
  and verified_at is null
  and verified_by is null
);

drop policy if exists medical_center_specialists_public_read on public.platform_medical_center_specialists;
create policy medical_center_specialists_public_read
on public.platform_medical_center_specialists for select
to anon, authenticated
using (
  exists (
    select 1 from public.platform_medical_centers c
    where c.id = center_id
      and c.verification_status = 'verified'
      and c.is_published = true
  )
);

drop policy if exists medical_center_specialists_owner_all on public.platform_medical_center_specialists;
create policy medical_center_specialists_owner_all
on public.platform_medical_center_specialists for all
to authenticated
using (private.is_platform_owner())
with check (private.is_platform_owner());

grant select on public.platform_medical_centers to anon, authenticated;
grant insert, update on public.platform_medical_centers to authenticated;
grant select on public.platform_medical_center_specialists to anon, authenticated;
grant insert, update, delete on public.platform_medical_center_specialists to authenticated;
