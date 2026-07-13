import { Task } from '../types';

/** Formats an ISO date as a short relative string: "today", "in 3 days", "2 days ago", etc. */
export function formatRelative(iso: string | null): string {
  if (!iso) return '';
  const target = new Date(iso);
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dayDiff = Math.round(
    (startOfDay(target).getTime() - startOfDay(now).getTime()) / (1000 * 60 * 60 * 24)
  );

  if (dayDiff === 0) return 'today';
  if (dayDiff === 1) return 'tomorrow';
  if (dayDiff === -1) return 'yesterday';
  if (dayDiff > 1) return `in ${dayDiff} days`;
  return `${Math.abs(dayDiff)} days ago`;
}

export function recurrenceLabel(recurrence: string): string {
  switch (recurrence) {
    case 'daily':
      return 'Daily';
    case 'weekly':
      return 'Weekly';
    case 'monthly':
      return 'Monthly';
    default:
      return '';
  }
}

/**
 * A task is actionable "today" if it's a one-off task that hasn't been
 * completed yet, or a recurring task whose next due date has arrived
 * (today or earlier - i.e. due or overdue).
 */
export function isEligibleToday(task: Task): boolean {
  if (task.recurrence === 'none') {
    return !task.completed_at;
  }
  if (!task.next_due_at) return true;
  return new Date(task.next_due_at) <= new Date();
}
