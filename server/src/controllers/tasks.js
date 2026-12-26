import mongoose from 'mongoose';
import Project from '../models/Project.js';
import Task, { PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { logActivity } from '../models/Activity.js';

const mine = (req) => ({ _id: req.params.id, owner: req.userId });
const missing = (res, item = 'Task') => res.status(404).json({ success: false, error: `${item} not found` });
const ownsProject = (req) => Project.exists({ _id: req.body.project, owner: req.userId });
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  newest: { createdAt: -1 },
  priority: { priorityRank: -1, createdAt: -1 },
  status: { statusRank: 1, createdAt: -1 },
  dueDate: { noDueDate: 1, dueDate: 1 }, // tasks without a date go last
};

export async function listTasks(req, res) {
  const { project, search, status, priority, sort } = res.locals.query;
  // aggregate() does not convert string ids, so do it here
  const filter = { owner: new mongoose.Types.ObjectId(req.userId) };
  if (project) filter.project = new mongoose.Types.ObjectId(project);
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };

  const tasks = await Task.aggregate([
    { $match: filter },
    { $addFields: {
      priorityRank: { $indexOfArray: [PRIORITIES, '$priority'] },
      statusRank: { $indexOfArray: [TASK_STATUSES, '$status'] },
      noDueDate: { $eq: [{ $ifNull: ['$dueDate', null] }, null] },
    } },
    { $sort: SORTS[sort] },
    { $project: { priorityRank: 0, statusRank: 0, noDueDate: 0 } },
  ]);
  res.json({ success: true, data: tasks });
}

export async function getTask(req, res) {
  const task = await Task.findOne(mine(req));
  if (!task) return missing(res);
  res.json({ success: true, data: task });
}

export async function createTask(req, res) {
  if (!(await ownsProject(req))) return missing(res, 'Project');
  const task = await Task.create({ ...req.body, owner: req.userId });
  await logActivity(req.userId, 'created', 'task', task.title);
  res.status(201).json({ success: true, data: task });
}

export async function updateTask(req, res) {
  // Moving a task is only allowed into your own project
  if (req.body.project && !(await ownsProject(req))) return missing(res, 'Project');
  const task = await Task.findOneAndUpdate(mine(req), req.body, { returnDocument: 'after', runValidators: true });
  if (!task) return missing(res);
  await logActivity(req.userId, 'updated', 'task', task.title);
  res.json({ success: true, data: task });
}

export async function deleteTask(req, res) {
  const task = await Task.findOneAndDelete(mine(req));
  if (!task) return missing(res);
  await logActivity(req.userId, 'deleted', 'task', task.title);
  res.json({ success: true, data: null });
}
