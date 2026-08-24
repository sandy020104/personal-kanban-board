import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Column as ColumnType } from '@kanban/shared';
import { useBoardStore } from '../../store/boardStore';
import { tasksForColumn } from '../../store/selectors';
import { Card } from './Card';
import { IconButton } from '../common/IconButton';

interface ColumnProps {
  column: ColumnType;
  onAddTask: (columnId: string) => void;
  onEditTask: (taskId: string) => void;
  onOpenSettings: (columnId: string) => void;
}

export function Column({ column, onAddTask, onEditTask, onOpenSettings }: ColumnProps) {
  const board = useBoardStore((state) => state.board);
  const tasks = tasksForColumn(board, column);
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-slate-100/80">
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-sm font-semibold text-slate-700">{column.name}</h2>
          <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-xs font-medium text-slate-500">
            {tasks.length}
          </span>
          {column.isDoneColumn && (
            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-700">
              Done
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          <IconButton label="Add task" onClick={() => onAddTask(column.id)}>
            +
          </IconButton>
          <IconButton label="Column settings" onClick={() => onOpenSettings(column.id)}>
            ⋯
          </IconButton>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`flex min-h-24 flex-1 flex-col gap-2 rounded-lg p-3 transition-colors ${
          isOver ? 'bg-indigo-50' : ''
        }`}
      >
        <SortableContext items={column.taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <Card key={task.id} task={task} onClick={() => onEditTask(task.id)} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 py-6 text-xs text-slate-400">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}
