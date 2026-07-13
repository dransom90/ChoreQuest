import { supabase } from './supabase';
import { DraftStep, Recurrence, Step, Task, TaskWithSteps } from '../types';
import { isEligibleToday } from './dates';

function computeNextDueAt(recurrence: Recurrence, from: Date = new Date()): string | null {
  const next = new Date(from);
  switch (recurrence) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      return next.toISOString();
    case 'weekly':
      next.setDate(next.getDate() + 7);
      return next.toISOString();
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      return next.toISOString();
    case 'none':
    default:
      return null;
  }
}

/** Ask the AI to break a task into small, ADHD-friendly steps. */
export async function generateSteps(
  title: string,
  contextNote: string
): Promise<DraftStep[]> {
  const { data, error } = await supabase.functions.invoke('generate-steps', {
    body: { title, context_note: contextNote },
  });
  if (error) throw error;
  return data.steps as DraftStep[];
}

export async function getRecurringTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .neq('recurrence', 'none')
    .order('next_due_at', { ascending: true });
  if (error) throw error;
  return data as Task[];
}

export async function getTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Task[];
}

/**
 * Picks a random task the user could do right now (see isEligibleToday),
 * optionally excluding one - used both for the initial "Give me a task!"
 * pick and for rerolling to a different one. Returns null if nothing
 * else qualifies.
 */
export async function pickRandomEligibleTask(excludeId?: string): Promise<Task | null> {
  const tasks = await getTasks();
  const eligible = tasks.filter((t) => isEligibleToday(t) && t.id !== excludeId);
  if (eligible.length === 0) return null;
  return eligible[Math.floor(Math.random() * eligible.length)];
}

export async function getTaskWithSteps(taskId: string): Promise<TaskWithSteps> {
  const { data: task, error: taskError } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .single();
  if (taskError) throw taskError;

  const { data: steps, error: stepsError } = await supabase
    .from('steps')
    .select('*')
    .eq('task_id', taskId)
    .order('position', { ascending: true });
  if (stepsError) throw stepsError;

  return { ...(task as Task), steps: steps as Step[] };
}

/** Create a task plus its steps in one go, after the user has reviewed/edited them. */
export async function createTaskWithSteps(
  title: string,
  contextNote: string,
  draftSteps: DraftStep[],
  recurrence: Recurrence = 'none'
): Promise<TaskWithSteps> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in');

  const { data: task, error: taskError } = await supabase
    .from('tasks')
    .insert({
      title,
      context_note: contextNote || null,
      user_id: user.id,
      recurrence,
      // Recurring tasks are "due" as soon as they're created, so they
      // show up right away in the recurring list instead of waiting a
      // full cycle for their first appearance.
      next_due_at: recurrence === 'none' ? null : new Date().toISOString(),
    })
    .select()
    .single();
  if (taskError) throw taskError;

  const rows = draftSteps.map((s, i) => ({
    task_id: task.id,
    position: i,
    content: s.content,
    estimated_minutes: s.estimated_minutes,
  }));

  const { data: steps, error: stepsError } = await supabase
    .from('steps')
    .insert(rows)
    .select();
  if (stepsError) throw stepsError;

  const sorted = (steps as Step[]).sort((a, b) => a.position - b.position);
  return { ...(task as Task), steps: sorted };
}

export async function markStepDone(stepId: string, isDone: boolean) {
  const { error } = await supabase
    .from('steps')
    .update({ is_done: isDone })
    .eq('id', stepId);
  if (error) throw error;
}

export async function setCurrentStepIndex(taskId: string, index: number) {
  const { error } = await supabase
    .from('tasks')
    .update({ current_step_index: index })
    .eq('id', taskId);
  if (error) throw error;
}

/**
 * Finishes a task's current run. One-off tasks get marked completed and stay
 * that way. Recurring tasks reset all their steps and roll forward to the
 * next due date instead, so the same task is ready to go again next cycle.
 */
export async function completeTask(task: Task) {
  if (task.recurrence === 'none') {
    const { error } = await supabase
      .from('tasks')
      .update({ completed_at: new Date().toISOString() })
      .eq('id', task.id);
    if (error) throw error;
    return;
  }

  const { error: stepsError } = await supabase
    .from('steps')
    .update({ is_done: false })
    .eq('task_id', task.id);
  if (stepsError) throw stepsError;

  const now = new Date();
  const { error: taskError } = await supabase
    .from('tasks')
    .update({
      current_step_index: 0,
      completed_at: null,
      last_completed_at: now.toISOString(),
      next_due_at: computeNextDueAt(task.recurrence, now),
    })
    .eq('id', task.id);
  if (taskError) throw taskError;
}

export async function deleteTask(taskId: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', taskId);
  if (error) throw error;
}
