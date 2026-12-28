import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { ENROLLMENT_STATUSES, type EnrollmentStatus } from '@/lib/domain-constants';

export { ENROLLMENT_STATUSES, type EnrollmentStatus };

export interface IEnrollment extends Document {
  clerkUserId: string;
  courseId: Types.ObjectId;
  status: EnrollmentStatus;
  paymentRef: string;
  completedLessonIds: string[];
  progressPercent: number;
  certificateId: string;
  enrolledAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    clerkUserId: { type: String, required: true, trim: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    status: { type: String, enum: ENROLLMENT_STATUSES, default: 'active' },
    paymentRef: { type: String, default: '' },
    completedLessonIds: { type: [String], default: [] },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
    certificateId: { type: String, default: '' },
    enrolledAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

EnrollmentSchema.index({ clerkUserId: 1, courseId: 1 }, { unique: true });
EnrollmentSchema.index({ courseId: 1, status: 1 });

const Enrollment =
  mongoose.models.Enrollment || mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
export default Enrollment;
