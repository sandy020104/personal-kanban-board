import { describe, it, expect, beforeEach } from 'vitest';
import { createDefaultBoard } from '@kanban/shared';
import { useBoardStore } from './boardStore';

const TODO = 'col-todo';
const IN_PROGRESS = 'col-in-progress';
const DONE = 'col-done';

beforeEach(() => {
  useBoardStore.setState({ board: createDefaultBoard(), isLoaded: true, isAnalyticsOpen: false });
});

describe('addTask', () => {
  it('adds a task to the given column and returns its id', () => {
    const id = useBoardStore.getState().addTask(TODO, { title: 'Write plan', priority: 'high' });
    const { board } = useBoardStore.getState();

    expect(board.tasks[id]).toMatchObject({ title: 'Write plan', priority: 'high' });
    expect(board.columns.find((c) => c.id === TODO)?.taskIds).toEqual([id]);
  });

  it('marks a task completed immediately when added to a done column', () => {
    const id = useBoardStore.getState().addTask(DONE, { title: 'Already done', priority: 'low' });
    expect(useBoardStore.getState().board.tasks[id].completedAt).toBeDefined();
  });
});

describe('editTask', () => {
  it('updates only the provided fields', () => {
    const id = useBoardStore.getState().addTask(TODO, {
      title: 'Original',
      description: 'desc',
      priority: 'medium',
    });

    useBoardStore.getState().editTask(id, { title: 'Updated' });
    const task = useBoardStore.getState().board.tasks[id];

    expect(task.title).toBe('Updated');
    expect(task.description).toBe('desc');
    expect(task.priority).toBe('medium');
  });
});

describe('deleteTask', () => {
  it('removes the task and its reference from its column', () => {
    const id = useBoardStore.getState().addTask(TODO, { title: 'Temp', priority: 'low' });
    useBoardStore.getState().deleteTask(id);
    const { board } = useBoardStore.getState();

    expect(board.tasks[id]).toBeUndefined();
    expect(board.columns.find((c) => c.id === TODO)?.taskIds).toEqual([]);
  });
});

describe('moveTask', () => {
  it('moves a task across columns and appends to source/target correctly', () => {
    const id = useBoardStore.getState().addTask(TODO, { title: 'Move me', priority: 'medium' });
    useBoardStore.getState().moveTask(id, IN_PROGRESS, 0);
    const { board } = useBoardStore.getState();

    expect(board.columns.find((c) => c.id === TODO)?.taskIds).toEqual([]);
    expect(board.columns.find((c) => c.id === IN_PROGRESS)?.taskIds).toEqual([id]);
  });

  it('reorders within the same column', () => {
    const a = useBoardStore.getState().addTask(TODO, { title: 'A', priority: 'low' });
    const b = useBoardStore.getState().addTask(TODO, { title: 'B', priority: 'low' });
    const c = useBoardStore.getState().addTask(TODO, { title: 'C', priority: 'low' });

    useBoardStore.getState().moveTask(a, TODO, 2);
    const taskIds = useBoardStore.getState().board.columns.find((col) => col.id === TODO)?.taskIds;

    expect(taskIds).toEqual([b, c, a]);
  });

  it('sets completedAt when moved into a done column, clears it when moved out', () => {
    const id = useBoardStore.getState().addTask(TODO, { title: 'Finish me', priority: 'high' });

    useBoardStore.getState().moveTask(id, DONE, 0);
    expect(useBoardStore.getState().board.tasks[id].completedAt).toBeDefined();

    useBoardStore.getState().moveTask(id, IN_PROGRESS, 0);
    expect(useBoardStore.getState().board.tasks[id].completedAt).toBeUndefined();
  });
});

describe('addColumn / renameColumn', () => {
  it('adds a new column with an empty task list', () => {
    const id = useBoardStore.getState().addColumn('Backlog');
    const column = useBoardStore.getState().board.columns.find((c) => c.id === id);
    expect(column).toMatchObject({ name: 'Backlog', taskIds: [] });
  });

  it('renames a column', () => {
    useBoardStore.getState().renameColumn(TODO, 'Inbox');
    expect(useBoardStore.getState().board.columns.find((c) => c.id === TODO)?.name).toBe('Inbox');
  });
});

describe('deleteColumn', () => {
  it('deletes tasks along with the column when strategy is delete', () => {
    const id = useBoardStore.getState().addTask(TODO, { title: 'Gone', priority: 'low' });
    useBoardStore.getState().deleteColumn(TODO, { mode: 'delete' });
    const { board } = useBoardStore.getState();

    expect(board.columns.find((c) => c.id === TODO)).toBeUndefined();
    expect(board.tasks[id]).toBeUndefined();
  });

  it('moves tasks to the target column when strategy is move, updating completedAt for the new column', () => {
    const id = useBoardStore.getState().addTask(IN_PROGRESS, { title: 'Relocate', priority: 'low' });
    useBoardStore.getState().deleteColumn(IN_PROGRESS, { mode: 'move', targetColumnId: DONE });
    const { board } = useBoardStore.getState();

    expect(board.columns.find((c) => c.id === IN_PROGRESS)).toBeUndefined();
    expect(board.columns.find((c) => c.id === DONE)?.taskIds).toContain(id);
    expect(board.tasks[id].completedAt).toBeDefined();
  });

  it('refuses to delete the last remaining column', () => {
    useBoardStore.getState().deleteColumn(IN_PROGRESS, { mode: 'delete' });
    useBoardStore.getState().deleteColumn(DONE, { mode: 'delete' });
    useBoardStore.getState().deleteColumn(TODO, { mode: 'delete' });

    expect(useBoardStore.getState().board.columns).toHaveLength(1);
  });
});

describe('reorderColumns', () => {
  it('moves a column to a new position', () => {
    useBoardStore.getState().reorderColumns(0, 2);
    const names = useBoardStore.getState().board.columns.map((c) => c.id);
    expect(names).toEqual([IN_PROGRESS, DONE, TODO]);
  });
});

describe('toggleAnalyticsPanel', () => {
  it('flips isAnalyticsOpen', () => {
    expect(useBoardStore.getState().isAnalyticsOpen).toBe(false);
    useBoardStore.getState().toggleAnalyticsPanel();
    expect(useBoardStore.getState().isAnalyticsOpen).toBe(true);
  });
});

describe('setPriorityColor', () => {
  it('updates the color for a single priority without touching others', () => {
    useBoardStore.getState().setPriorityColor('high', '#000000');
    const { priorityColors } = useBoardStore.getState().board.settings;
    expect(priorityColors.high).toBe('#000000');
    expect(priorityColors.medium).not.toBe('#000000');
  });
});
