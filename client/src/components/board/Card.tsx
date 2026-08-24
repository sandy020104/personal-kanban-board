import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format, parseISO, isPast, isToday } from 'date-fns';
import type { Task } from '@kanban/shared';
import { useBoardStore } from '../../store/boardStore';
import { PriorityTag } from '../common/PriorityTag';

export function Card({ task, onClick }: { task: Task; onClick: () => void }) {
  const color = useBoardStore((state) => state.board.settings.priorityColors[task.priority]);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const dueDate = task.dueDate ? parseISO(task.dueDate) : undefined;
  const isOverdue = dueDate && !task.completedAt && isPast(dueDate) && !isToday(dueDate);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="cursor-grab touch-none rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <p className="text-sm font-medium text-slate-800">{task.title}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <PriorityTag priority={task.priority} color={color} />
        {dueDate && (
          <span
            className={`text-xs ${isOverdue ? 'font-medium text-red-600' : 'text-slate-400'}`}
          >
            {format(dueDate, 'MMM d')}
          </span>
        )}
      </div>
    </div>
  );
}
