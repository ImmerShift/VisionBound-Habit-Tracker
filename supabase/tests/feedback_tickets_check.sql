-- Check for migration 0004: staff can report an issue in their own name only,
-- and only super-admins can read and resolve reports. Run it after the
-- migrations, in the SQL editor. It leaves nothing behind (everything is rolled back).
-- Passing: no error. Failing: "assert failed: <what broke>".
begin;

-- A throwaway staff member and super-admin (the signup trigger makes their profiles).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000b1', 'staff-check@example.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'admin-check@example.test');
update public.profiles set role = 'superadmin' where id = '00000000-0000-0000-0000-0000000000b2';

set local role authenticated;

-- 1. As the staff member.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}', true);
do $$
declare n int;
begin
  insert into public.feedback_tickets (target_id, target_title, issue_type, message)
  values ('05', 'Card five', 'typo', 'Spelling mistake in the quote.');

  begin
    insert into public.feedback_tickets (user_id, target_id, target_title, issue_type, message)
    values ('00000000-0000-0000-0000-0000000000b2', '05', 'Card five', 'typo', 'pretending to be someone else');
    assert false, 'staff filed a ticket in someone else''s name';
  exception when insufficient_privilege then null;  -- refused, as expected
  end;

  assert (select count(*) from public.feedback_tickets) = 0, 'staff can read tickets';
  update public.feedback_tickets set status = 'resolved';
  get diagnostics n = row_count;
  assert n = 0, 'staff resolved a ticket';
end $$;

-- 2. As the super-admin.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}', true);
do $$
declare n int;
begin
  assert (select count(*) from public.feedback_tickets where target_id = '05') = 1, 'super-admin cannot see the report';
  assert (select user_id from public.feedback_tickets where target_id = '05') = '00000000-0000-0000-0000-0000000000b1',
    'report is not in the reporter''s name';
  update public.feedback_tickets set status = 'resolved' where target_id = '05';
  get diagnostics n = row_count;
  assert n = 1, 'super-admin could not resolve the report';
  assert exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'feedback_tickets'),
    'new reports will not reach the Inbox live';
end $$;

rollback;
