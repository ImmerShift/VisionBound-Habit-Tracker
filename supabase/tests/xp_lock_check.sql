-- Check for migration 0003: a signed-in user cannot raise their own XP, and
-- log_habit() pays the right amount once. Run it after the migrations, in the
-- SQL editor. It leaves nothing behind (everything is rolled back).
-- Passing: no error. Failing: "assert failed: <what broke>".
begin;

-- A throwaway user; the signup trigger gives them a profile with 0 XP.
insert into auth.users (id, email)
values ('00000000-0000-0000-0000-0000000000aa', 'xp-check@example.test');

-- From here on, act like the app: the "authenticated" role with this user's token.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000aa","role":"authenticated"}', true);

do $$
declare
  r json;
  me constant uuid := '00000000-0000-0000-0000-0000000000aa';
begin
  -- 1. Writing XP, streak or role straight into the profile is ignored.
  update public.profiles
     set xp = 999999, streak_current = 99, role = 'superadmin', name = 'Renamed'
   where id = me;
  assert (select xp from public.profiles where id = me) = 0, 'direct xp write got through';
  assert (select streak_current from public.profiles where id = me) = 0, 'direct streak write got through';
  assert (select role::text from public.profiles where id = me) = 'employee', 'role write got through';
  assert (select name from public.profiles where id = me) = 'Renamed', 'normal profile edits must still work';

  -- 2. The old adjust_xp is gone; if 0002 re-created it later, it changes nothing.
  if to_regprocedure('public.adjust_xp(integer)') is not null then
    execute 'select public.adjust_xp(1000)';
    assert (select xp from public.profiles where id = me) = 0, 'adjust_xp still mints XP';
  end if;

  -- 3. Three days in a row: 10 + 50 a day, plus 200 at the 3-day milestone.
  r := public.log_habit('101', current_date - 1);
  assert (r->>'earned')::int = 60, 'day 1 should pay 60, got ' || r;
  r := public.log_habit('101', current_date);
  assert (r->>'earned')::int = 60 and (r->>'streak_current')::int = 2, 'day 2 should pay 60, streak 2, got ' || r;
  r := public.log_habit('101', current_date + 1);
  assert (r->>'earned')::int = 260 and (r->>'milestone')::int = 3, 'day 3 should pay 260 with milestone 3, got ' || r;

  -- 4. Same card, same day again: nothing.
  r := public.log_habit('101', current_date);
  assert (r->>'earned')::int = 0, 'same card twice in a day paid again, got ' || r;

  -- 5. Other cards pay 10 each (no streak bonus twice), up to 3 cards a day.
  r := public.log_habit('102', current_date);
  assert (r->>'earned')::int = 10, 'second card should pay 10, got ' || r;
  r := public.log_habit('103', current_date);
  assert (r->>'earned')::int = 10, 'third card should pay 10, got ' || r;
  r := public.log_habit('104', current_date);
  assert (r->>'earned')::int = 0, 'fourth card in a day paid, got ' || r;
  assert (r->>'xp')::int = 400, 'total should be 60+60+260+10+10 = 400, got ' || r;
  assert (r->>'streak_current')::int = 3, 'logging an older day must not move the streak, got ' || r;

  -- 6. Days far from today are refused.
  begin
    perform public.log_habit('101', current_date - 5);
    assert false, 'a log 5 days back was accepted';
  exception when raise_exception then null;  -- 'invalid day', as expected
  end;
end $$;

rollback;
