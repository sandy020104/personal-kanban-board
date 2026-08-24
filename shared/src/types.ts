export type Priority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Column {
  id: string;
  name: string;
  taskIds: string[];
  isDoneColumn?: boolean;
}

export interface BoardSettings {
  priorityColors: Record<Priority, string>;
}

export interface Board {
  id: string;
  columns: Column[];
  tasks: Record<string, Task>;
  settings: BoardSettings;
  version: number;
  updatedAt: string;
}

export const DEFAULT_PRIORITY_COLORS: Record<Priority, string> = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#22c55e',
};

export function createDefaultBoard(now: string = new Date().toISOString()): Board {
  return {
    id: 'board-1',
    columns: [
      { id: 'col-todo', name: 'To Do', taskIds: [] },
      { id: 'col-in-progress', name: 'In Progress', taskIds: [] },
      { id: 'col-done', name: 'Done', taskIds: [], isDoneColumn: true },
    ],
    tasks: {},
    settings: {
      priorityColors: { ...DEFAULT_PRIORITY_COLORS },
    },
    version: 1,
    updatedAt: now,
  };
}
