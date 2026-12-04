-- =============================================================================
-- VisionBound — migration 0004: "Report issue" tickets reach the content team
-- =============================================================================
-- Run in Supabase dashboard: SQL Editor -> New query -> paste -> Run. Safe to re-run.
-- Check it with supabase/tests/feedback_tickets_check.sql.
--
-- Staff flag a mistake on a card; super-admins see it in their Inbox and mark it
-- resolved. Reporters can only add tickets in their own name; only super-admins
-- can read or change them.
-- =============================================================================

create table if not exists public.feedback_tickets (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  target_id    text not null check (length(target_id) between 1 and 40),
  target_title text not null check (length(target_title) between 1 and 300),
  issue_type   text not null check (issue_type in ('broken_link', 'typo', 'disagreement', 'suggestion')),
  message      text not null check (length(message) between 1 and 2000),
  status       text not null default 'open' check (status in ('open', 'resolved')),
  created_at   timestamptz not null default now()
);

alter table public.feedback_tickets enable row level security;

drop policy if exists "report an issue"             on public.feedback_tickets;
drop policy if exists "superadmin reads tickets"    on public.feedback_tickets;
drop policy if exists "superadmin resolves tickets" on public.feedback_tickets;

create policy "report an issue" on public.feedback_tickets
  for insert to authenticated
  with check ( user_id = auth.uid() and status = 'open' );

create policy "superadmin reads tickets" on public.feedback_tickets
  for select using ( public.current_user_role() = 'superadmin' );

create policy "superadmin resolves tickets" on public.feedback_tickets
  for update using ( public.current_user_role() = 'superadmin' );

-- New reports reach open Inboxes live. Realtime checks the policies above, so
-- only super-admins hear about them.
do $$ begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'feedback_tickets') then
    alter publication supabase_realtime add table public.feedback_tickets;
  end if;
end $$;
