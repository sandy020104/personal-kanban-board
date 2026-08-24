import type { Board } from '@kanban/shared';

export async function getBoard(): Promise<Board> {
  const res = await fetch('/api/board');
  if (!res.ok) {
    throw new Error(`Failed to load board: ${res.status}`);
  }
  const data = await res.json();
  return data.board as Board;
}

export async function saveBoard(board: Board): Promise<Board> {
  const res = await fetch('/api/board', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ board }),
  });
  if (!res.ok) {
    throw new Error(`Failed to save board: ${res.status}`);
  }
  const data = await res.json();
  return data.board as Board;
}
