import { describe, it, expect } from 'vitest';
import { createDefaultBoard } from '@kanban/shared';
import { computeCompletedThisWeek, computePriorityBreakdown, computeTotalTasks } from './stats';

// Wednesday, 2026-08-19 -> Monday-start week is 2026-08-17 .. 2026-08-23
const REFERENCE = new Date('2026-08-19T12:00:00.000Z');

function taskWithCompletedAt(id: string, completedAt: string | undefined, priority: 'high' | 'medium' | 'low' = 'medium') {
  return {
    id,
    title: id,
    description: '',
    priority,
    createdAt: '2026-08-01T00:00:00.000Z',
    completedAt,
  };
}

describe('computeCompletedThisWeek', () => {
  it('counts only tasks completed within the current Monday-start week', () => {
    const board = createDefaultBoard();
    board.tasks = {
      inWeek: taskWithCompletedAt('inWeek', '2026-08-18T00:00:00.000Z'),
      beforeWeek: taskWithCompletedAt('beforeWeek', '2026-08-10T00:00:00.000Z'),
      afterWeek: taskWithCompletedAt('afterWeek', '2026-09-01T00:00:00.000Z'),
      notCompleted: taskWithCompletedAt('notCompleted', undefined),
    };

    expect(computeCompletedThisWeek(board, REFERENCE)).toBe(1);
  });

  it('returns 0 when nothing is completed', () => {
    const board = createDefaultBoard();
    expect(computeCompletedThisWeek(board, REFERENCE)).toBe(0);
  });
});

describe('computePriorityBreakdown', () => {
  it('tallies tasks by priority', () => {
    const board = createDefaultBoard();
    board.tasks = {
      a: taskWithCompletedAt('a', undefined, 'high'),
      b: taskWithCompletedAt('b', undefined, 'high'),
      c: taskWithCompletedAt('c', undefined, 'low'),
    };

    expect(computePriorityBreakdown(board)).toEqual({ high: 2, medium: 0, low: 1 });
  });
});

describe('computeTotalTasks', () => {
  it('counts all tasks regardless of column', () => {
    const board = createDefaultBoard();
    board.tasks = {
      a: taskWithCompletedAt('a', undefined),
      b: taskWithCompletedAt('b', undefined),
    };
    expect(computeTotalTasks(board)).toBe(2);
  });
});
