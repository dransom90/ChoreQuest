-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query)

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  context_note text,
  current_step_index int not null default 0,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  recurrence text not null default 'none' check (recurrence in ('none', 'daily', 'weekly', 'monthly')),
  next_due_at timestamptz,
  last_completed_at timestamptz
);

create table if not exists steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  position int not null,
  content text not null,
  is_done boolean not null default false,
  estimated_minutes int
);

create index if not exists steps_task_id_idx on steps(task_id);
create index if not exists tasks_user_id_idx on tasks(user_id);

alter table tasks enable row level security;
alter table steps enable row level security;

-- Users can only see and modify their own tasks.
create policy "Users manage their own tasks"
  on tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Steps are only accessible through a task the user owns.
create policy "Users manage steps on their own tasks"
  on steps for all
  using (exists (select 1 from tasks where tasks.id = steps.task_id and tasks.user_id = auth.uid()))
  with check (exists (select 1 from tasks where tasks.id = steps.task_id and tasks.user_id = auth.uid()));
