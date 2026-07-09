-- =============================================================================
-- VisionBound — Phase 0 migration 0001: auth + company foundation
-- =============================================================================
-- Run this in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to re-run: every object is created with "if not exists" guards or
-- "create or replace".
--
-- What this sets up:
--   * companies                 organizations that buy VisionBound
--   * profiles                  one row per auth user (name, ROLE, company, xp...)
--   * a trigger that creates a profile automatically on signup
--   * Row Level Security so users can only see their own data (managers/admins
--     get scoped read access), and CANNOT promote themselves to admin
-- =============================================================================

-- 1. Role type -----------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('employee', 'manager', 'superadmin');
  end if;
end $$;

-- 2. Companies -----------------------------------------------------------------
create table if not exists public.companies (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  company_code  text unique,
  created_at    timestamptz not null default now()
);

-- 3. Profiles (1:1 with auth.users) --------------------------------------------
create table if not exists public.profiles (
  id                          uuid primary key references auth.users(id) on delete cascade,
  email                       text,
  name                        text,
  role                        public.user_role not null default 'employee',
  company_id                  uuid references public.companies(id) on delete set null,
  avatar_url                  text,
  focus_area                  text,
  app_mode                    text not null default 'service',
  xp                          integer not null default 0,
  streak_current              integer not null default 0,
  streak_longest              integer not null default 0,
  last_log_date               date,
  service_assessment_done     boolean not null default false,
  leadership_assessment_done  boolean not null default false,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

-- 4. Helper functions ----------------------------------------------------------
-- SECURITY DEFINER so they can read profiles without tripping RLS recursion.
create or replace function public.current_user_role()
returns public.user_role
language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.current_user_company()
returns uuid
language sql stable security definer set search_path = public
as $$ select company_id from public.profiles where id = auth.uid() $$;

-- 5. Auto-create a profile row whenever a new auth user signs up ---------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Before-update trigger: refresh updated_at AND block privilege escalation --
-- A user editing their own row can never change their own role or company.
-- Role/company changes are only possible via a superadmin or the service_role
-- key (server-side), where auth.uid() does not match the row owner.
create or replace function public.profiles_before_update()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  new.updated_at := now();
  if auth.uid() = old.id and public.current_user_role() <> 'superadmin' then
    new.role := old.role;
    new.company_id := old.company_id;
  end if;
  return new;
end $$;

drop trigger if exists profiles_before_update on public.profiles;
create trigger profiles_before_update
  before update on public.profiles
  for each row execute function public.profiles_before_update();

-- 7. Enable Row Level Security -------------------------------------------------
alter table public.profiles  enable row level security;
alter table public.companies enable row level security;

-- 8. Profiles policies ---------------------------------------------------------
drop policy if exists "own profile - select"        on public.profiles;
drop policy if exists "staff read company profiles" on public.profiles;
drop policy if exists "own profile - update"        on public.profiles;
drop policy if exists "superadmin update profiles"  on public.profiles;

create policy "own profile - select" on public.profiles
  for select using ( auth.uid() = id );

-- managers see their company; superadmins see everyone
create policy "staff read company profiles" on public.profiles
  for select using (
    public.current_user_role() = 'superadmin'
    or (public.current_user_role() = 'manager' and company_id = public.current_user_company())
  );

create policy "own profile - update" on public.profiles
  for update using ( auth.uid() = id ) with check ( auth.uid() = id );

create policy "superadmin update profiles" on public.profiles
  for update using ( public.current_user_role() = 'superadmin' );

-- 9. Companies policies --------------------------------------------------------
drop policy if exists "read own company"          on public.companies;
drop policy if exists "superadmin manage company" on public.companies;

create policy "read own company" on public.companies
  for select using (
    public.current_user_role() = 'superadmin' or id = public.current_user_company()
  );

create policy "superadmin manage company" on public.companies
  for all using ( public.current_user_role() = 'superadmin' )
  with check ( public.current_user_role() = 'superadmin' );

-- 10. Seed one GENERIC demo tenant (handy for testing; harmless in production) --
-- VisionBound is a multi-tenant SaaS: each customer org is a row here. This seed
-- is deliberately generic and must NOT imply any specific real customer.
insert into public.companies (name, company_code)
values ('Demo Hotel', 'DEMO-2026')
on conflict (company_code) do nothing;
