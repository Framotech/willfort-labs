import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { LECTURE_PROVIDERS, type LectureProvider } from '@/lib/domain-constants';

export { LECTURE_PROVIDERS, type LectureProvider };

export interface ILectureRecording extends Document {
  courseId: Types.ObjectId;
  title: string;
  description: string;
  provider: LectureProvider;
  recordingUrl: string;
  slidesUrl: string;
  duration: string;
  moduleTitle: string;
  recordedAt?: Date;
  published: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const LectureRecordingSchema = new Schema<ILectureRecording>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    provider: { type: String, enum: LECTURE_PROVIDERS, default: 'panopto' },
    recordingUrl: { type: String, required: true, trim: true },
    slidesUrl: { type: String, default: '' },
    duration: { type: String, default: '' },
    moduleTitle: { type: String, default: '' },
    recordedAt: { type: Date },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

LectureRecordingSchema.index({ courseId: 1, published: 1, order: 1, createdAt: -1 });

const LectureRecording =
  mongoose.models.LectureRecording ||
  mongoose.model<ILectureRecording>('LectureRecording', LectureRecordingSchema);

export default LectureRecording;
