-- =============================================================================
-- VisionBound — migration 0003: XP and streaks are earned on the server only
-- =============================================================================
-- Run in Supabase dashboard: SQL Editor -> New query -> paste -> Run. Safe to re-run.
-- Safe before or after 0002_phase1_persistence.sql: if 0002 runs later and
-- re-creates adjust_xp, the trigger below still ignores its writes.
-- Check it with supabase/tests/xp_lock_check.sql.
--
-- Before this, any signed-in user could raise their own XP (a direct UPDATE on
-- profiles, or adjust_xp(999999)), and XP buys real perks. After this:
--   * xp, streak_*, last_log_date and milestones_hit change only inside
--     log_habit() (or from the dashboard / service_role key).
--   * log_habit(card, day) pays 10 XP once per card per day, for at most 3 cards
--     a day, plus 50 when the daily streak moves and 200 at streak milestones
--     (same numbers as the app's defaults).
-- Spending XP on rewards gets its own server function (audit finding 4).
-- =============================================================================

alter table public.profiles
  add column if not exists milestones_hit integer[] not null default '{}';

-- 1. One row per paid habit log; the primary key is the once-per-card-per-day rule.
create table if not exists public.habit_logs (
  user_id    uuid not null references auth.users(id) on delete cascade,
  card_id    text not null,
  log_day    date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, card_id, log_day)
);
-- RLS on and no policies: the app cannot read or write this table directly.
alter table public.habit_logs enable row level security;

-- 2. Same trigger as 0001, plus: signed-in callers cannot change the score
--    columns unless the write comes from log_habit(). auth.uid() is null for the
--    SQL editor and the service_role key, which stay allowed.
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
  if auth.uid() is not null and coalesce(current_setting('vb.score_write', true), '') <> 'on' then
    new.xp := old.xp;
    new.streak_current := old.streak_current;
    new.streak_longest := old.streak_longest;
    new.last_log_date := old.last_log_date;
    new.milestones_hit := old.milestones_hit;
  end if;
  return new;
end $$;

-- 3. The only way to earn XP. Returns the new totals for the app to show.
create or replace function public.log_habit(p_card_id text, p_day date)
returns json
language plpgsql security definer set search_path = public
as $$
declare
  uid    uuid := auth.uid();
  p      public.profiles;
  earned integer := 0;
  hit    integer;
  streak integer;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if p_card_id is null or length(p_card_id) not between 1 and 40 then
    raise exception 'invalid card';
  end if;
  -- ponytail: the browser sends its own local date, accepted within a day of the
  -- server's (UTC) date; store each user's time zone if the spare day gets abused.
  if p_day is null or p_day not between current_date - 1 and current_date + 1 then
    raise exception 'invalid day';
  end if;

  -- Lock the row so two taps at once cannot both pass the checks below.
  select * into p from public.profiles where id = uid for update;
  if not found then raise exception 'no profile'; end if;

  if (select count(*) from public.habit_logs where user_id = uid and log_day = p_day) < 3 then
    insert into public.habit_logs (user_id, card_id, log_day)
      values (uid, p_card_id, p_day)
      on conflict do nothing;
    if found then earned := 10; end if;
  end if;

  streak := p.streak_current;
  if earned > 0 and (p.last_log_date is null or p_day > p.last_log_date) then
    streak := case when p.last_log_date = p_day - 1 then p.streak_current + 1 else 1 end;
    earned := earned + 50;
    if streak = any (array[3, 7, 14, 21, 30, 66, 100]) and not (streak = any (p.milestones_hit)) then
      hit := streak;
      earned := earned + 200;
    end if;
  end if;

  if earned > 0 then
    perform set_config('vb.score_write', 'on', true);
    update public.profiles set
      xp             = p.xp + earned,
      streak_current = streak,
      streak_longest = greatest(p.streak_longest, streak),
      last_log_date  = greatest(p.last_log_date, p_day),
      milestones_hit = case when hit is null then p.milestones_hit else p.milestones_hit || hit end
    where id = uid
    returning * into p;
    perform set_config('vb.score_write', 'off', true);
  end if;

  return json_build_object(
    'xp', p.xp,
    'streak_current', p.streak_current,
    'streak_longest', p.streak_longest,
    'last_log_date', p.last_log_date,
    'earned', earned,
    'milestone', hit
  );
end $$;

revoke all on function public.log_habit(text, date) from public, anon;
grant execute on function public.log_habit(text, date) to authenticated;

-- 4. The old "client picks the amount" function from 0002, if it was ever run.
drop function if exists public.adjust_xp(integer);
