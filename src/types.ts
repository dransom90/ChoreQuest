export type Step = {
  id: string;
  task_id: string;
  position: number;
  content: string;
  is_done: boolean;
  estimated_minutes: number | null;
};

export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export type Task = {
  id: string;
  user_id: string;
  title: string;
  context_note: string | null;
  current_step_index: number;
  created_at: string;
  completed_at: string | null;
  recurrence: Recurrence;
  next_due_at: string | null;
  last_completed_at: string | null;
};

export type TaskWithSteps = Task & {
  steps: Step[];
};

// Shape returned by the generate-steps Edge Function, before anything
// is saved to the database (no ids yet).
export type DraftStep = {
  content: string;
  estimated_minutes: number | null;
};
