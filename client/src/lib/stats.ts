import { startOfWeek, endOfWeek, isWithinInterval, parseISO } from 'date-fns';
import type { Board, Priority, Task } from '@kanban/shared';

export function computeCompletedThisWeek(board: Board, referenceDate: Date = new Date()): number {
  const interval = {
    start: startOfWeek(referenceDate, { weekStartsOn: 1 }),
    end: endOfWeek(referenceDate, { weekStartsOn: 1 }),
  };

  return Object.values(board.tasks).filter((task: Task) => {
    if (!task.completedAt) return false;
    return isWithinInterval(parseISO(task.completedAt), interval);
  }).length;
}

export function computePriorityBreakdown(board: Board): Record<Priority, number> {
  const breakdown: Record<Priority, number> = { high: 0, medium: 0, low: 0 };
  for (const task of Object.values(board.tasks)) {
    breakdown[task.priority] += 1;
  }
  return breakdown;
}

export function computeTotalTasks(board: Board): number {
  return Object.keys(board.tasks).length;
}
