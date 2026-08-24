import type { Priority } from '@kanban/shared';
import { useBoardStore } from '../../store/boardStore';

const order: Priority[] = ['high', 'medium', 'low'];
const labels: Record<Priority, string> = { high: 'High', medium: 'Medium', low: 'Low' };

export function PriorityBreakdown({ breakdown }: { breakdown: Record<Priority, number> }) {
  const colors = useBoardStore((state) => state.board.settings.priorityColors);
  const total = order.reduce((sum, p) => sum + breakdown[p], 0);

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">Tasks by priority</p>
      <div className="mt-3 space-y-2">
        {order.map((p) => {
          const count = breakdown[p];
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <div key={p} className="flex items-center gap-2">
              <span className="w-16 shrink-0 text-xs text-slate-500">{labels[p]}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, backgroundColor: colors[p] }}
                />
              </div>
              <span className="w-6 shrink-0 text-right text-xs font-medium text-slate-600">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
