import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  ASSIGNMENT_TYPES,
  SUBMISSION_TYPES,
  type AssignmentType,
  type SubmissionType,
} from '@/lib/domain-constants';

export { ASSIGNMENT_TYPES, SUBMISSION_TYPES, type AssignmentType, type SubmissionType };

export interface IAssignment extends Document {
  courseId: Types.ObjectId;
  title: string;
  instructions: string;
  type: AssignmentType;
  maxPoints: number;
  dueDate?: Date;
  submissionType: SubmissionType;
  attachmentUrl: string;
  published: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: true, trim: true },
    instructions: { type: String, default: '' },
    type: { type: String, enum: ASSIGNMENT_TYPES, default: 'assignment' },
    maxPoints: { type: Number, default: 100, min: 0, max: 10000 },
    dueDate: { type: Date },
    submissionType: { type: String, enum: SUBMISSION_TYPES, default: 'any' },
    attachmentUrl: { type: String, default: '' },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

AssignmentSchema.index({ courseId: 1, published: 1, dueDate: 1, order: 1 });

const Assignment =
  mongoose.models.Assignment || mongoose.model<IAssignment>('Assignment', AssignmentSchema);

export default Assignment;
