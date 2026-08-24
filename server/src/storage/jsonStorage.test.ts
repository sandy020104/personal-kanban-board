import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createDefaultBoard } from '@kanban/shared';

let tmpDir: string;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kanban-storage-test-'));
  process.env.KANBAN_DATA_DIR = tmpDir;
});

afterEach(async () => {
  delete process.env.KANBAN_DATA_DIR;
  await fs.rm(tmpDir, { recursive: true, force: true });
});

describe('jsonStorage', () => {
  it('creates and returns a default board when no file exists', async () => {
    const { readBoard } = await import('./jsonStorage.js');
    const board = await readBoard();

    expect(board.columns).toHaveLength(3);
    expect(board.columns.map((c) => c.name)).toEqual(['To Do', 'In Progress', 'Done']);

    const written = await fs.readFile(path.join(tmpDir, 'board.json'), 'utf-8');
    expect(JSON.parse(written).id).toBe('board-1');
  });

  it('round-trips a written board through readBoard', async () => {
    const { readBoard, writeBoard } = await import('./jsonStorage.js');
    const board = createDefaultBoard();
    board.tasks['task-1'] = {
      id: 'task-1',
      title: 'Write tests',
      description: 'covering storage',
      priority: 'high',
      createdAt: new Date().toISOString(),
    };
    board.columns[0].taskIds.push('task-1');

    await writeBoard(board);
    const reloaded = await readBoard();

    expect(reloaded.tasks['task-1'].title).toBe('Write tests');
    expect(reloaded.columns[0].taskIds).toEqual(['task-1']);
  });

  it('writes a .bak file containing the previous version on overwrite', async () => {
    const { writeBoard } = await import('./jsonStorage.js');
    const first = createDefaultBoard();
    await writeBoard(first);

    const second = { ...createDefaultBoard(), id: 'board-2' };
    await writeBoard(second);

    const backup = JSON.parse(await fs.readFile(path.join(tmpDir, 'board.json.bak'), 'utf-8'));
    expect(backup.id).toBe('board-1');

    const current = JSON.parse(await fs.readFile(path.join(tmpDir, 'board.json'), 'utf-8'));
    expect(current.id).toBe('board-2');
  });

  it('recovers with a fresh default board when the file is corrupt', async () => {
    await fs.mkdir(tmpDir, { recursive: true });
    await fs.writeFile(path.join(tmpDir, 'board.json'), '{ not valid json', 'utf-8');

    const { readBoard } = await import('./jsonStorage.js');
    const board = await readBoard();

    expect(board.columns).toHaveLength(3);
  });

  it('recovers with a fresh default board when the file fails schema validation', async () => {
    await fs.mkdir(tmpDir, { recursive: true });
    await fs.writeFile(path.join(tmpDir, 'board.json'), JSON.stringify({ foo: 'bar' }), 'utf-8');

    const { readBoard } = await import('./jsonStorage.js');
    const board = await readBoard();

    expect(board.columns).toHaveLength(3);
  });
});
