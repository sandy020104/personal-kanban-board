import { useMemo } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { computeCompletedThisWeek, computePriorityBreakdown, computeTotalTasks } from '../../lib/stats';
import { CompletedThisWeekStat } from './CompletedThisWeekStat';
import { PriorityBreakdown } from './PriorityBreakdown';

export function AnalyticsPanel() {
  const board = useBoardStore((state) => state.board);

  const completedThisWeek = useMemo(() => computeCompletedThisWeek(board), [board]);
  const breakdown = useMemo(() => computePriorityBreakdown(board), [board]);
  const total = useMemo(() => computeTotalTasks(board), [board]);

  return (
    <div className="border-b border-slate-200 bg-slate-50/60 px-6 py-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <CompletedThisWeekStat count={completedThisWeek} />
        <PriorityBreakdown breakdown={breakdown} />
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total tasks</p>
          <p className="mt-1 text-2xl font-semibold text-slate-800">{total}</p>
        </div>
      </div>
    </div>
  );
}
