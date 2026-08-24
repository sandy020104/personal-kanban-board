import type { Board } from '@kanban/shared';
import { useBoardStore } from '../store/boardStore';
import { saveBoard } from './api';

const DEBOUNCE_MS = 400;

let debounceTimer: ReturnType<typeof setTimeout> | undefined;
let lastSavedUpdatedAt: string | undefined;
let unsubscribe: (() => void) | undefined;

function flush(board: Board): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = undefined;
  }
  lastSavedUpdatedAt = board.updatedAt;
  void saveBoard(board);
}

export function startPersistence(): () => void {
  unsubscribe = useBoardStore.subscribe((state) => {
    if (!state.isLoaded) return;
    const board = state.board;

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      lastSavedUpdatedAt = board.updatedAt;
      void saveBoard(board);
    }, DEBOUNCE_MS);
  });

  const handleFlush = () => {
    const state = useBoardStore.getState();
    if (state.isLoaded && state.board.updatedAt !== lastSavedUpdatedAt) {
      flush(state.board);
    }
  };

  window.addEventListener('beforeunload', handleFlush);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') handleFlush();
  });

  return () => {
    unsubscribe?.();
    window.removeEventListener('beforeunload', handleFlush);
  };
}
