-- ============================================================
-- SevnnHQ: Profiles table + Row Level Security
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. Profiles table
--    - id mirrors auth.users.id (one-to-one)
--    - full_name: display name collected at sign-up
--    - role: application role (default 'member')
--    - created_at: timestamp, auto-set on insert
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  role        text not null default 'member',
  created_at  timestamptz not null default now()
);

-- 2. Enable Row Level Security
alter table public.profiles enable row level security;

-- 3. RLS Policies
--    Users can read only their own row
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

--    Users can insert their own row (called once at sign-up via trigger)
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

--    Users can update only their own row
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 4. Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

-- Drop if already exists to allow re-running safely
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
