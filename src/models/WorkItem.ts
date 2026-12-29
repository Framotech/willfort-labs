import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  WORK_ITEM_PRIORITIES,
  WORK_ITEM_STATUSES,
  WORK_ITEM_TYPES,
  type WorkItemPriority,
  type WorkItemStatus,
  type WorkItemType,
} from '@/lib/domain-constants';

export {
  WORK_ITEM_PRIORITIES,
  WORK_ITEM_STATUSES,
  WORK_ITEM_TYPES,
  type WorkItemPriority,
  type WorkItemStatus,
  type WorkItemType,
};

export interface IWorkItem extends Document {
  projectId: Types.ObjectId;
  title: string;
  description: string;
  type: WorkItemType;
  status: WorkItemStatus;
  priority: WorkItemPriority;
  assigneeId: string;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WorkItemSchema = new Schema<IWorkItem>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    type: { type: String, enum: WORK_ITEM_TYPES, default: 'task' },
    status: { type: String, enum: WORK_ITEM_STATUSES, default: 'backlog' },
    priority: { type: String, enum: WORK_ITEM_PRIORITIES, default: 'medium' },
    assigneeId: { type: String, default: '' },
    dueDate: { type: Date },
  },
  { timestamps: true },
);

WorkItemSchema.index({ projectId: 1, status: 1, priority: 1 });
WorkItemSchema.index({ assigneeId: 1, status: 1 });

const WorkItem = mongoose.models.WorkItem || mongoose.model<IWorkItem>('WorkItem', WorkItemSchema);
export default WorkItem;
