-- Run this in the Supabase SQL editor if you already ran schema.sql before
-- recurrence support was added. Safe to run even on a fresh database
-- (the IF NOT EXISTS / conditional checks make it a no-op there).

alter table tasks add column if not exists recurrence text not null default 'none'
  check (recurrence in ('none', 'daily', 'weekly', 'monthly'));

alter table tasks add column if not exists next_due_at timestamptz;
alter table tasks add column if not exists last_completed_at timestamptz;
