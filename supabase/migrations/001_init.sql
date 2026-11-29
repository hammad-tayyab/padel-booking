-- ============================================================
-- GIKI Padel Court Booking System — Initial Schema
-- ============================================================

-- Enable btree_gist for exclusion constraint (prevent double-booking)
create extension if not exists btree_gist;

-- ============================================================
-- TABLE: profiles
-- Mirrors auth.users; created automatically via trigger.
-- ============================================================
create table if not exists profiles (
  id         uuid primary key references auth.users on delete cascade,
  full_name  text not null,
  created_at timestamptz default now()
);

-- ============================================================
-- TABLE: courts
-- Seeded manually; clients can only SELECT.
-- ============================================================
create table if not exists courts (
  id   serial primary key,
  name text unique not null
);

-- ============================================================
-- TABLE: bookings
-- Core reservation table. user_id defaults to the caller's uid.
-- Exclusion constraint prevents overlapping bookings per court.
-- ============================================================
create table if not exists bookings (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade default auth.uid(),
  court_id   int  not null references courts(id),
  start_time timestamptz not null,
  end_time   timestamptz not null,
  created_at timestamptz default now(),
  check (end_time > start_time),
  -- Prevent double-booking: no two bookings can share the same court
  -- and have overlapping time ranges.
  exclude using gist (
    court_id with =,
    tstzrange(start_time, end_time) with &&
  )
);

-- ============================================================
-- RLS: Enable on all tables
-- ============================================================
alter table profiles enable row level security;
alter table courts   enable row level security;
alter table bookings enable row level security;

-- ============================================================
-- RLS POLICIES: profiles
-- ============================================================

-- Users may only read their own profile row.
create policy "profiles: select own"
  on profiles for select
  using (auth.uid() = id);

-- A new profile may only be inserted for the calling user.
create policy "profiles: insert own"
  on profiles for insert
  with check (auth.uid() = id);

-- Users may only update their own profile row.
create policy "profiles: update own"
  on profiles for update
  using (auth.uid() = id);

-- Users may only delete their own profile row.
create policy "profiles: delete own"
  on profiles for delete
  using (auth.uid() = id);

-- ============================================================
-- RLS POLICIES: courts
-- ============================================================

-- Any authenticated user may browse courts; no mutations from client.
create policy "courts: select for authenticated"
  on courts for select
  to authenticated
  using (true);

-- ============================================================
-- RLS POLICIES: bookings
-- ============================================================

-- Users may only read their own bookings.
create policy "bookings: select own"
  on bookings for select
  using (auth.uid() = user_id);

-- Users may only insert a booking where user_id equals their uid.
create policy "bookings: insert own"
  on bookings for insert
  with check (auth.uid() = user_id);

-- Users may only update a booking that belongs to them,
-- and they may not change the user_id to someone else's.
create policy "bookings: update own"
  on bookings for update
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users may only cancel (delete) their own bookings.
create policy "bookings: delete own"
  on bookings for delete
  using (auth.uid() = user_id);

-- ============================================================
-- TRIGGER: handle_new_user
-- Automatically creates a profiles row when a user signs up.
-- Uses security definer so the trigger can bypass RLS.
-- search_path is locked to 'public' to prevent search_path injection.
-- ============================================================
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ============================================================
-- RPC: taken_slots
-- Returns booked start/end times for a court on a given day
-- (in Asia/Karachi timezone). Runs as security definer so it
-- can bypass RLS and not expose user_id to the caller.
-- Only authenticated users may call it.
-- ============================================================
create or replace function taken_slots(p_court int, p_day date)
returns table(start_time timestamptz, end_time timestamptz)
language sql
security definer
set search_path = public
as $$
  select b.start_time, b.end_time
  from   bookings b
  where  b.court_id = p_court
    and  (b.start_time at time zone 'Asia/Karachi')::date = p_day;
$$;

-- Grant execute only to authenticated users (not anon).
grant execute on function taken_slots(int, date) to authenticated;
