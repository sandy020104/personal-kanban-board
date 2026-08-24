import type { Board, Column, Task } from '@kanban/shared';

export function tasksForColumn(board: Board, column: Column): Task[] {
  return column.taskIds.map((id) => board.tasks[id]).filter((t): t is Task => Boolean(t));
}
