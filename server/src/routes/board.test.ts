import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createDefaultBoard } from '@kanban/shared';

let tmpDir: string;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kanban-api-test-'));
  process.env.KANBAN_DATA_DIR = tmpDir;
});

afterEach(async () => {
  delete process.env.KANBAN_DATA_DIR;
  await fs.rm(tmpDir, { recursive: true, force: true });
});

describe('GET /api/board', () => {
  it('returns a default board on first request', async () => {
    const { createApp } = await import('../app.js');
    const app = createApp();

    const res = await request(app).get('/api/board');

    expect(res.status).toBe(200);
    expect(res.body.board.columns).toHaveLength(3);
  });
});

describe('PUT /api/board', () => {
  it('saves a valid board and returns it with a fresh updatedAt', async () => {
    const { createApp } = await import('../app.js');
    const app = createApp();
    const board = createDefaultBoard();

    const res = await request(app).put('/api/board').send({ board });

    expect(res.status).toBe(200);
    expect(res.body.board.id).toBe(board.id);
    expect(res.body.board.updatedAt).not.toBe(board.updatedAt);

    const getRes = await request(app).get('/api/board');
    expect(getRes.body.board.id).toBe(board.id);
  });

  it('rejects an invalid board payload without writing to disk', async () => {
    const { createApp } = await import('../app.js');
    const app = createApp();

    const res = await request(app).put('/api/board').send({ board: { foo: 'bar' } });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();

    const files = await fs.readdir(tmpDir).catch(() => []);
    expect(files).not.toContain('board.json');
  });
});

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const { createApp } = await import('../app.js');
    const app = createApp();

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
