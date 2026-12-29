import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { SUBMISSION_STATUSES, type SubmissionStatus } from '@/lib/domain-constants';

export { SUBMISSION_STATUSES, type SubmissionStatus };

export interface ISubmission extends Document {
  assignmentId: Types.ObjectId;
  courseId: Types.ObjectId;
  clerkUserId: string;
  studentName: string;
  studentEmail: string;
  submissionText: string;
  submissionUrl: string;
  attachmentUrl: string;
  status: SubmissionStatus;
  score?: number | null;
  feedback: string;
  submittedAt: Date;
  gradedAt?: Date;
  gradedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    clerkUserId: { type: String, required: true, trim: true },
    studentName: { type: String, default: '' },
    studentEmail: { type: String, default: '' },
    submissionText: { type: String, default: '' },
    submissionUrl: { type: String, default: '' },
    attachmentUrl: { type: String, default: '' },
    status: { type: String, enum: SUBMISSION_STATUSES, default: 'submitted' },
    score: { type: Number, default: null },
    feedback: { type: String, default: '' },
    submittedAt: { type: Date, default: Date.now },
    gradedAt: { type: Date },
    gradedBy: { type: String, default: '' },
  },
  { timestamps: true },
);

SubmissionSchema.index({ assignmentId: 1, clerkUserId: 1 }, { unique: true });
SubmissionSchema.index({ courseId: 1, status: 1, submittedAt: -1 });

const Submission =
  mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);

export default Submission;
