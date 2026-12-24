import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, required: true },
  itemType: { type: String, required: true },
  itemTitle: { type: String, required: true },
}, { timestamps: true });

const Activity = mongoose.model('Activity', activitySchema);

// A failed log entry must not fail a change that is already saved
export const logActivity = (owner, action, itemType, itemTitle) =>
  Activity.create({ owner, action, itemType, itemTitle }).catch(console.error);

export default Activity;
