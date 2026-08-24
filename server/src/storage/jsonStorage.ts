import fs from 'node:fs/promises';
import path from 'node:path';
import { boardSchema, createDefaultBoard, type Board } from '@kanban/shared';
import { getBoardFilePath, getBoardBackupFilePath, getDataDir } from './paths.js';

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(getDataDir(), { recursive: true });
}

export async function readBoard(): Promise<Board> {
  await ensureDataDir();
  const filePath = getBoardFilePath();

  let raw: string;
  try {
    raw = await fs.readFile(filePath, 'utf-8');
  } catch {
    const fresh = createDefaultBoard();
    await writeBoard(fresh);
    return fresh;
  }

  try {
    const parsed = boardSchema.parse(JSON.parse(raw));
    return parsed;
  } catch {
    // Corrupt or invalid file: fall back to a fresh default board rather than crashing.
    const fresh = createDefaultBoard();
    await writeBoard(fresh);
    return fresh;
  }
}

export async function writeBoard(board: Board): Promise<Board> {
  await ensureDataDir();
  const filePath = getBoardFilePath();
  const backupPath = getBoardBackupFilePath();
  const tmpPath = path.join(getDataDir(), `.board.json.${process.pid}.${Date.now()}.tmp`);

  const toSave: Board = { ...board, updatedAt: new Date().toISOString() };
  const serialized = JSON.stringify(toSave, null, 2);

  // Best-effort backup of the previous file before overwriting.
  try {
    await fs.copyFile(filePath, backupPath);
  } catch {
    // No existing file yet (first write) — nothing to back up.
  }

  // Atomic write: write to a temp file, then rename over the target.
  await fs.writeFile(tmpPath, serialized, 'utf-8');
  await fs.rename(tmpPath, filePath);

  return toSave;
}
