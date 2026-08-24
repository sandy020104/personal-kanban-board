import { z } from 'zod';

export const prioritySchema = z.enum(['high', 'medium', 'low']);

export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  priority: prioritySchema,
  dueDate: z.string().optional(),
  createdAt: z.string(),
  completedAt: z.string().optional(),
});

export const columnSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  taskIds: z.array(z.string()),
  isDoneColumn: z.boolean().optional(),
});

export const boardSettingsSchema = z.object({
  priorityColors: z.object({
    high: z.string(),
    medium: z.string(),
    low: z.string(),
  }),
});

export const boardSchema = z.object({
  id: z.string().min(1),
  columns: z.array(columnSchema).min(1),
  tasks: z.record(taskSchema),
  settings: boardSettingsSchema,
  version: z.number(),
  updatedAt: z.string(),
});
