import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// server/src/storage -> server/data
const defaultDataDir = path.resolve(__dirname, '..', '..', 'data');

export function getDataDir(): string {
  return process.env.KANBAN_DATA_DIR ?? defaultDataDir;
}

export function getBoardFilePath(): string {
  return path.join(getDataDir(), 'board.json');
}

export function getBoardBackupFilePath(): string {
  return path.join(getDataDir(), 'board.json.bak');
}
