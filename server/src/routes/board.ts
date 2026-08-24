import { Router } from 'express';
import { boardSchema } from '@kanban/shared';
import { readBoard, writeBoard } from '../storage/jsonStorage.js';

export const boardRouter = Router();

boardRouter.get('/board', async (_req, res, next) => {
  try {
    const board = await readBoard();
    res.json({ board });
  } catch (err) {
    next(err);
  }
});

boardRouter.put('/board', async (req, res, next) => {
  const result = boardSchema.safeParse(req.body?.board);

  if (!result.success) {
    res.status(400).json({ error: 'Invalid board payload', details: result.error.issues });
    return;
  }

  try {
    const saved = await writeBoard(result.data);
    res.json({ board: saved });
  } catch (err) {
    next(err);
  }
});
