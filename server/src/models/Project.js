import mongoose from 'mongoose';

export const PROJECT_STATUSES = ['Planning', 'Active', 'On Hold', 'Completed'];

const projectSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  deadline: { type: Date, default: null },
  status: { type: String, enum: PROJECT_STATUSES, default: 'Planning' },
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
