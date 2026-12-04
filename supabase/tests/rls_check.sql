-- Check for migration 0001: who can read and change profiles and companies.
-- (Raising your own XP is checked in xp_lock_check.sql.) Run it after the
-- migrations, in the SQL editor. It leaves nothing behind (everything is rolled back).
-- Passing: no error. Failing: "assert failed: <what broke>".
begin;

-- Two hotels. Hotel A: two employees and a manager. Hotel B: one employee. Plus a superadmin.
insert into public.companies (id, name) values
  ('00000000-0000-0000-0000-0000000000ca', 'RLS check hotel A'),
  ('00000000-0000-0000-0000-0000000000cb', 'RLS check hotel B');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'rls-a1@example.test'),
  ('00000000-0000-0000-0000-0000000000a2', 'rls-a2@example.test'),
  ('00000000-0000-0000-0000-0000000000a3', 'rls-manager@example.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'rls-b1@example.test'),
  ('00000000-0000-0000-0000-0000000000c1', 'rls-admin@example.test');
update public.profiles set company_id = '00000000-0000-0000-0000-0000000000ca'
 where id in ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000a3');
update public.profiles set company_id = '00000000-0000-0000-0000-0000000000cb' where id = '00000000-0000-0000-0000-0000000000b1';
update public.profiles set role = 'manager'    where id = '00000000-0000-0000-0000-0000000000a3';
update public.profiles set role = 'superadmin' where id = '00000000-0000-0000-0000-0000000000c1';

-- From here on, act like the app: the "authenticated" role with one user's token at a time.
set local role authenticated;

-- 1. Employee a1 (hotel A).
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
do $$
declare n int;
begin
  assert (select count(*) from public.profiles) = 1, 'an employee can read other profiles';
  assert (select count(*) from public.companies) = 1, 'an employee can read other companies';

  update public.profiles set role = 'superadmin', company_id = '00000000-0000-0000-0000-0000000000cb'
   where id = '00000000-0000-0000-0000-0000000000a1';
  assert (select role::text from public.profiles where id = '00000000-0000-0000-0000-0000000000a1') = 'employee', 'an employee made themselves superadmin';
  assert (select company_id from public.profiles where id = '00000000-0000-0000-0000-0000000000a1') = '00000000-0000-0000-0000-0000000000ca', 'an employee moved to another company';

  update public.profiles set name = 'Hacked' where id = '00000000-0000-0000-0000-0000000000a2';
  get diagnostics n = row_count;
  assert n = 0, 'an employee changed a colleague''s profile';

  begin
    insert into public.companies (name) values ('Made by an employee');
    assert false, 'an employee created a company';
  exception when insufficient_privilege then null;  -- refused by RLS, as expected
  end;
end $$;

-- 2. Manager a3 (hotel A): sees hotel A only, cannot promote anyone.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a3","role":"authenticated"}', true);
do $$
declare n int;
begin
  assert (select count(*) from public.profiles) = 3, 'a manager should see exactly the 3 profiles of hotel A';
  assert not exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-0000000000b1'), 'a manager can read another hotel''s staff';

  update public.profiles set role = 'manager' where id = '00000000-0000-0000-0000-0000000000a1';
  get diagnostics n = row_count;
  assert n = 0, 'a manager changed an employee''s role';
end $$;

-- 3. Superadmin: sees both hotels and can change roles.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}', true);
do $$
begin
  assert (select count(*) from public.profiles where email like 'rls-%@example.test') = 5, 'a superadmin should see all profiles';
  update public.profiles set role = 'manager' where id = '00000000-0000-0000-0000-0000000000a1';
  assert (select role::text from public.profiles where id = '00000000-0000-0000-0000-0000000000a1') = 'manager', 'a superadmin could not change a role';
end $$;

rollback;
