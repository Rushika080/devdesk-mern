import Project from '../models/Project.js';
import Task, { TASK_STATUSES, PRIORITIES } from '../models/Task.js';
import Activity from '../models/Activity.js';

export async function getStats(req, res) {
  const owner = req.userId;
  const count = (field, names) =>
    Promise.all(names.map(async (name) => ({ name, value: await Task.countDocuments({ owner, [field]: name }) })));

  const [projects, byStatus, byPriority, activity] = await Promise.all([
    Project.countDocuments({ owner }),
    count('status', TASK_STATUSES),
    count('priority', PRIORITIES),
    Activity.find({ owner }).sort({ createdAt: -1 }).limit(8),
  ]);
  res.json({ success: true, data: { projects, byStatus, byPriority, activity } });
}
