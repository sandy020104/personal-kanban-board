import { create } from 'zustand';
import {
  createDefaultBoard,
  type Board,
  type Column,
  type Priority,
  type Task,
} from '@kanban/shared';
import { getBoard } from '../lib/api';

export type DeleteColumnStrategy = { mode: 'move'; targetColumnId: string } | { mode: 'delete' };

export interface BoardState {
  board: Board;
  isLoaded: boolean;
  isAnalyticsOpen: boolean;

  loadBoard: () => Promise<void>;

  addTask: (
    columnId: string,
    input: { title: string; description?: string; priority: Priority; dueDate?: string },
  ) => string;
  editTask: (
    taskId: string,
    updates: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>>,
  ) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, toColumnId: string, toIndex: number) => void;

  addColumn: (name: string) => string;
  renameColumn: (columnId: string, name: string) => void;
  deleteColumn: (columnId: string, strategy: DeleteColumnStrategy) => void;
  reorderColumns: (fromIndex: number, toIndex: number) => void;
  setColumnIsDone: (columnId: string, isDoneColumn: boolean) => void;

  toggleAnalyticsPanel: () => void;
  setPriorityColor: (priority: Priority, colorHex: string) => void;
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function findColumnByTask(columns: Column[], taskId: string): Column | undefined {
  return columns.find((c) => c.taskIds.includes(taskId));
}

export const useBoardStore = create<BoardState>((set, get) => ({
  board: createDefaultBoard(),
  isLoaded: false,
  isAnalyticsOpen: false,

  loadBoard: async () => {
    const board = await getBoard();
    set({ board, isLoaded: true });
  },

  addTask: (columnId, input) => {
    const id = newId('task');
    set((state) => {
      const column = state.board.columns.find((c) => c.id === columnId);
      if (!column) return state;

      const task: Task = {
        id,
        title: input.title,
        description: input.description ?? '',
        priority: input.priority,
        dueDate: input.dueDate,
        createdAt: new Date().toISOString(),
        completedAt: column.isDoneColumn ? new Date().toISOString() : undefined,
      };

      return {
        board: {
          ...state.board,
          tasks: { ...state.board.tasks, [id]: task },
          columns: state.board.columns.map((c) =>
            c.id === columnId ? { ...c, taskIds: [...c.taskIds, id] } : c,
          ),
        },
      };
    });
    return id;
  },

  editTask: (taskId, updates) => {
    set((state) => {
      const existing = state.board.tasks[taskId];
      if (!existing) return state;
      return {
        board: {
          ...state.board,
          tasks: { ...state.board.tasks, [taskId]: { ...existing, ...updates } },
        },
      };
    });
  },

  deleteTask: (taskId) => {
    set((state) => {
      const { [taskId]: _removed, ...remainingTasks } = state.board.tasks;
      return {
        board: {
          ...state.board,
          tasks: remainingTasks,
          columns: state.board.columns.map((c) => ({
            ...c,
            taskIds: c.taskIds.filter((id) => id !== taskId),
          })),
        },
      };
    });
  },

  moveTask: (taskId, toColumnId, toIndex) => {
    set((state) => {
      const sourceColumn = findColumnByTask(state.board.columns, taskId);
      const targetColumn = state.board.columns.find((c) => c.id === toColumnId);
      const task = state.board.tasks[taskId];
      if (!sourceColumn || !targetColumn || !task) return state;

      const columns = state.board.columns.map((c) => {
        if (c.id === sourceColumn.id && c.id === targetColumn.id) {
          const withoutTask = c.taskIds.filter((id) => id !== taskId);
          const clampedIndex = Math.max(0, Math.min(toIndex, withoutTask.length));
          const next = [...withoutTask];
          next.splice(clampedIndex, 0, taskId);
          return { ...c, taskIds: next };
        }
        if (c.id === sourceColumn.id) {
          return { ...c, taskIds: c.taskIds.filter((id) => id !== taskId) };
        }
        if (c.id === targetColumn.id) {
          const clampedIndex = Math.max(0, Math.min(toIndex, c.taskIds.length));
          const next = [...c.taskIds];
          next.splice(clampedIndex, 0, taskId);
          return { ...c, taskIds: next };
        }
        return c;
      });

      const wasDone = Boolean(task.completedAt);
      const isNowDone = Boolean(targetColumn.isDoneColumn);
      let updatedTask = task;
      if (isNowDone && !wasDone) {
        updatedTask = { ...task, completedAt: new Date().toISOString() };
      } else if (!isNowDone && wasDone) {
        updatedTask = { ...task, completedAt: undefined };
      }

      return {
        board: {
          ...state.board,
          columns,
          tasks: { ...state.board.tasks, [taskId]: updatedTask },
        },
      };
    });
  },

  addColumn: (name) => {
    const id = newId('col');
    set((state) => ({
      board: {
        ...state.board,
        columns: [...state.board.columns, { id, name, taskIds: [] }],
      },
    }));
    return id;
  },

  renameColumn: (columnId, name) => {
    set((state) => ({
      board: {
        ...state.board,
        columns: state.board.columns.map((c) => (c.id === columnId ? { ...c, name } : c)),
      },
    }));
  },

  deleteColumn: (columnId, strategy) => {
    set((state) => {
      if (state.board.columns.length <= 1) return state;

      const column = state.board.columns.find((c) => c.id === columnId);
      if (!column) return state;

      let tasks = state.board.tasks;
      let columns = state.board.columns.filter((c) => c.id !== columnId);

      if (strategy.mode === 'move' && column.taskIds.length > 0) {
        const targetId = strategy.targetColumnId;
        columns = columns.map((c) =>
          c.id === targetId ? { ...c, taskIds: [...c.taskIds, ...column.taskIds] } : c,
        );
        const targetColumn = columns.find((c) => c.id === targetId);
        if (targetColumn) {
          const nowDone = Boolean(targetColumn.isDoneColumn);
          tasks = { ...tasks };
          for (const taskId of column.taskIds) {
            const task = tasks[taskId];
            if (!task) continue;
            const wasDone = Boolean(task.completedAt);
            if (nowDone && !wasDone) {
              tasks[taskId] = { ...task, completedAt: new Date().toISOString() };
            } else if (!nowDone && wasDone) {
              tasks[taskId] = { ...task, completedAt: undefined };
            }
          }
        }
      } else if (strategy.mode === 'delete') {
        tasks = { ...tasks };
        for (const taskId of column.taskIds) {
          delete tasks[taskId];
        }
      }

      return { board: { ...state.board, columns, tasks } };
    });
  },

  reorderColumns: (fromIndex, toIndex) => {
    set((state) => {
      const columns = [...state.board.columns];
      const [moved] = columns.splice(fromIndex, 1);
      if (!moved) return state;
      columns.splice(toIndex, 0, moved);
      return { board: { ...state.board, columns } };
    });
  },

  setColumnIsDone: (columnId, isDoneColumn) => {
    set((state) => ({
      board: {
        ...state.board,
        columns: state.board.columns.map((c) =>
          c.id === columnId ? { ...c, isDoneColumn } : c,
        ),
      },
    }));
  },

  toggleAnalyticsPanel: () => {
    set((state) => ({ isAnalyticsOpen: !state.isAnalyticsOpen }));
  },

  setPriorityColor: (priority, colorHex) => {
    set((state) => ({
      board: {
        ...state.board,
        settings: {
          ...state.board.settings,
          priorityColors: { ...state.board.settings.priorityColors, [priority]: colorHex },
        },
      },
    }));
  },
}));

// Exposed for tests / advanced consumers that need direct store access outside React.
export function getBoardState(): Board {
  return useBoardStore.getState().board;
}
