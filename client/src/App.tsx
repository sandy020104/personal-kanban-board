import { useEffect } from 'react';
import { useBoardStore } from './store/boardStore';
import { startPersistence } from './lib/persistence';
import { Board } from './components/board/Board';
import { AnalyticsPanel } from './components/analytics/AnalyticsPanel';
import { Button } from './components/common/Button';

export default function App() {
  const isLoaded = useBoardStore((state) => state.isLoaded);
  const isAnalyticsOpen = useBoardStore((state) => state.isAnalyticsOpen);
  const loadBoard = useBoardStore((state) => state.loadBoard);
  const toggleAnalyticsPanel = useBoardStore((state) => state.toggleAnalyticsPanel);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  useEffect(() => {
    const stop = startPersistence();
    return stop;
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-slate-400">
        Loading board…
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <h1 className="text-base font-semibold text-slate-800">Personal Kanban Board</h1>
        <Button variant={isAnalyticsOpen ? 'primary' : 'secondary'} onClick={toggleAnalyticsPanel}>
          {isAnalyticsOpen ? 'Hide analytics' : 'Show analytics'}
        </Button>
      </header>

      {isAnalyticsOpen && <AnalyticsPanel />}

      <Board />
    </div>
  );
}
