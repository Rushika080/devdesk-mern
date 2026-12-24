import { z } from 'zod';
import { PROJECT_STATUSES } from '../models/Project.js';
import { PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const title = z.string().trim().min(1, 'Required').max(120);
const description = z.string().trim().max(2000);
const date = z.iso.date('Use YYYY-MM-DD').nullable(); // null clears the date
const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const notEmpty = (data) => Object.keys(data).length > 0;

const project = z.object({
  name: title,
  description: description.optional(),
  deadline: date.optional(),
  status: z.enum(PROJECT_STATUSES).optional(),
});
const task = z.object({
  project: id,
  title,
  description: description.optional(),
  priority: z.enum(PRIORITIES).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  dueDate: date.optional(),
});

export const projectSchema = project;
export const projectUpdateSchema = project.partial().refine(notEmpty, 'Nothing to update');
export const taskSchema = task;
export const taskUpdateSchema = task.partial().refine(notEmpty, 'Nothing to update');
export const taskQuerySchema = z.object({
  project: id.optional(),
  search: z.string().trim().max(120).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  sort: z.enum(['newest', 'priority', 'status', 'dueDate']).default('newest'),
});
