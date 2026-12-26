import mongoose from 'mongoose';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { logActivity } from '../models/Activity.js';

// Ownership is part of the query, so another user's project is simply not found
const mine = (req) => ({ _id: req.params.id, owner: req.userId });
const missing = (res) => res.status(404).json({ success: false, error: 'Project not found' });

// Progress is calculated from tasks rather than stored
async function withProgress(projects, userId) {
  const counts = await Task.aggregate([
    { $match: { owner: new mongoose.Types.ObjectId(userId), project: { $in: projects.map((p) => p._id) } } },
    { $group: { _id: '$project', total: { $sum: 1 }, done: { $sum: { $cond: [{ $eq: ['$status', 'Done'] }, 1, 0] } } } },
  ]);
  return projects.map((project) => {
    const { total = 0, done = 0 } = counts.find((c) => c._id.equals(project._id)) ?? {};
    return { ...project.toObject(), totalTasks: total, doneTasks: done, progress: total ? Math.round((done / total) * 100) : 0 };
  });
}

export async function listProjects(req, res) {
  const projects = await Project.find({ owner: req.userId }).sort({ createdAt: -1 });
  res.json({ success: true, data: await withProgress(projects, req.userId) });
}

export async function getProject(req, res) {
  const project = await Project.findOne(mine(req));
  if (!project) return missing(res);
  const [data] = await withProgress([project], req.userId);
  res.json({ success: true, data });
}

export async function createProject(req, res) {
  const project = await Project.create({ ...req.body, owner: req.userId });
  await logActivity(req.userId, 'created', 'project', project.name);
  res.status(201).json({ success: true, data: project });
}

export async function updateProject(req, res) {
  const project = await Project.findOneAndUpdate(mine(req), req.body, { returnDocument: 'after', runValidators: true });
  if (!project) return missing(res);
  await logActivity(req.userId, 'updated', 'project', project.name);
  res.json({ success: true, data: project });
}

// A transaction: the project and its tasks are deleted together or not at all
export async function deleteProject(req, res) {
  let project;
  await mongoose.connection.transaction(async (session) => {
    project = await Project.findOneAndDelete(mine(req), { session });
    if (project) await Task.deleteMany({ project: project._id, owner: req.userId }, { session });
  });
  if (!project) return missing(res);
  await logActivity(req.userId, 'deleted', 'project', project.name);
  res.json({ success: true, data: null });
}
