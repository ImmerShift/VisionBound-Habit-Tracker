-- =============================================================================
-- VisionBound — migration 0005: a daily limit on AI calls per user
-- =============================================================================
-- Run in Supabase dashboard: SQL Editor -> New query -> paste -> Run. Safe to re-run.
-- Run it BEFORE deploying the new gemini Edge Function: the function needs it.
-- Check it with supabase/tests/ai_limit_check.sql.
--
-- The gemini function calls use_ai_call() before each Gemini request and says
-- no once a user passes the day's limit (AI_DAILY_LIMIT secret, default 50).
-- Users cannot read or change the counts themselves.
-- =============================================================================

create table if not exists public.ai_usage (
  user_id uuid    not null references public.profiles(id) on delete cascade,
  day     date    not null default current_date,
  calls   integer not null,
  primary key (user_id, day)
);

-- No policies: only use_ai_call() below writes here.
alter table public.ai_usage enable row level security;

-- Counts one AI call for the signed-in user and returns their total for today.
-- ponytail: the day turns over at midnight UTC, not at the user's local midnight.
create or replace function public.use_ai_call()
returns integer
language sql security definer set search_path = public
as $$
  insert into public.ai_usage (user_id, calls) values (auth.uid(), 1)
  on conflict (user_id, day) do update set calls = ai_usage.calls + 1
  returning calls;
$$;

revoke all on function public.use_ai_call() from public, anon;
grant execute on function public.use_ai_call() to authenticated;
