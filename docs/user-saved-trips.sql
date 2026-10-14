-- ============================================================
-- OdiTrail · user_saved_trips
-- ============================================================
-- Purpose:
--   Private per-user saved trip records for Supabase Auth users.
--   This table is separate from public.shared_trips, which remains
--   the public sharing snapshot table.
--
-- How to apply:
--   1. Confirm Supabase Auth Kakao provider is enabled.
--   2. Run this file in Supabase Dashboard > SQL Editor.
--   3. Deploy the app code that reads/writes user_saved_trips.
-- ============================================================

create table if not exists public.user_saved_trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  local_id text not null,
  title text not null,
  date text,
  region text,
  thumbnail_url text,
  trip_data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint user_saved_trips_trip_data_object_check
    check (jsonb_typeof(trip_data) = 'object')
);

create unique index if not exists uq_user_saved_trips_user_local_id
  on public.user_saved_trips (user_id, local_id);

create index if not exists idx_user_saved_trips_user_updated_at
  on public.user_saved_trips (user_id, updated_at desc)
  where deleted_at is null;

create index if not exists idx_user_saved_trips_user_deleted_at
  on public.user_saved_trips (user_id, deleted_at);

create or replace function public.update_user_saved_trips_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_saved_trips_updated_at on public.user_saved_trips;
create trigger trg_user_saved_trips_updated_at
before update on public.user_saved_trips
for each row execute procedure public.update_user_saved_trips_updated_at();

alter table public.user_saved_trips enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update on table public.user_saved_trips to authenticated;

drop policy if exists "Users can read own saved trips" on public.user_saved_trips;
create policy "Users can read own saved trips"
on public.user_saved_trips
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own saved trips" on public.user_saved_trips;
create policy "Users can insert own saved trips"
on public.user_saved_trips
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own saved trips" on public.user_saved_trips;
create policy "Users can update own saved trips"
on public.user_saved_trips
for update
to authenticated
using (auth.uid() = user_id and deleted_at is null)
with check (auth.uid() = user_id);
