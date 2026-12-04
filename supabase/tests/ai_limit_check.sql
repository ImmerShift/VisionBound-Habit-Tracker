-- Check for migration 0005: each user's AI calls are counted per day, apart
-- from other users, and nobody can read or reset the counts. Run it after the
-- migrations, in the SQL editor. It leaves nothing behind (everything is rolled back).
-- Passing: no error. Failing: "assert failed: <what broke>".
begin;

-- Two throwaway users (the signup trigger makes their profiles).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000d1', 'ai-check-1@example.test'),
  ('00000000-0000-0000-0000-0000000000d2', 'ai-check-2@example.test');

set local role authenticated;

-- 1. The first user makes three calls.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated"}', true);
do $$
declare n int;
begin
  assert public.use_ai_call() = 1, 'first call is not counted as 1';
  assert public.use_ai_call() = 2, 'second call is not counted as 2';
  assert public.use_ai_call() = 3, 'third call is not counted as 3';

  assert (select count(*) from public.ai_usage) = 0, 'users can read the AI counts';
  update public.ai_usage set calls = 0;
  get diagnostics n = row_count;
  assert n = 0, 'a user reset their own AI count';
  delete from public.ai_usage;
  get diagnostics n = row_count;
  assert n = 0, 'a user deleted their AI count';
end $$;

-- 2. The second user has their own count.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000d2","role":"authenticated"}', true);
do $$
begin
  assert public.use_ai_call() = 1, 'the second user shares the first user''s count';
end $$;

-- 3. Signed-out visitors cannot use it.
reset role;
set local role anon;
do $$
begin
  begin
    perform public.use_ai_call();
    assert false, 'a signed-out visitor used an AI call';
  exception when insufficient_privilege then null;  -- refused, as expected
  end;
end $$;

rollback;
