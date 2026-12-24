import mongoose from 'mongoose';

// Listed in workflow order, which is also the sort order
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const TASK_STATUSES = ['Todo', 'In Progress', 'In Review', 'Done'];

const taskSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  status: { type: String, enum: TASK_STATUSES, default: 'Todo' },
  dueDate: { type: Date, default: null },
}, { timestamps: true });

taskSchema.index({ owner: 1, project: 1 });

export default mongoose.model('Task', taskSchema);
