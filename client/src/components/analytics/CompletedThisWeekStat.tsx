export function CompletedThisWeekStat({ count }: { count: number }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">Completed this week</p>
      <p className="mt-1 text-2xl font-semibold text-slate-800">{count}</p>
    </div>
  );
}
