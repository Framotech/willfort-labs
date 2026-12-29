import mongoose, { Schema, type Document } from 'mongoose';
import {
  ACADEMY_TRACKS,
  ENROLLMENT_MODES,
  type AcademyTrack,
  type EnrollmentMode,
} from '@/lib/domain-constants';

export { ACADEMY_TRACKS, ENROLLMENT_MODES, type AcademyTrack, type EnrollmentMode };

export interface ICourseLesson {
  id: string;
  title: string;
  videoUrl: string;
  content: string;
  duration: string;
  isPreview: boolean;
}

export interface ICourseModule {
  title: string;
  lessons: ICourseLesson[];
}

export interface ICourse extends Document {
  title: string;
  slug: string;
  thumbnail: string;
  bannerImage: string;
  price: number;
  currency?: string;
  link: string;
  instructor: string;
  instructorId?: string;
  category: string;
  track?: AcademyTrack;
  enrollmentMode?: EnrollmentMode;
  introVideoUrl: string;
  enrollmentStatus: 'open' | 'waitlist' | 'closed';
  curriculum: string[];
  lessons: string[];
  modules?: ICourseModule[];
  outcomes?: string[];
  techStack: string[];
  description: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  published: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const CourseLessonSchema = new Schema<ICourseLesson>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    videoUrl: { type: String, default: '' },
    content: { type: String, default: '' },
    duration: { type: String, default: '' },
    isPreview: { type: Boolean, default: false },
  },
  { _id: false },
);

const CourseModuleSchema = new Schema<ICourseModule>(
  {
    title: { type: String, required: true },
    lessons: { type: [CourseLessonSchema], default: [] },
  },
  { _id: false },
);

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true },
    slug: { type: String, default: '', index: true },
    thumbnail: { type: String, default: '' },
    bannerImage: { type: String, default: '' },
    price: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    link: { type: String, default: '' },
    instructor: { type: String, default: 'Willfort Academy Faculty' },
    instructorId: { type: String, default: '' },
    category: { type: String, default: 'Development' },
    track: { type: String, enum: ACADEMY_TRACKS, default: 'Software Development' },
    enrollmentMode: { type: String, enum: ENROLLMENT_MODES, default: 'free' },
    introVideoUrl: { type: String, default: '' },
    enrollmentStatus: {
      type: String,
      enum: ['open', 'waitlist', 'closed'],
      default: 'open',
    },
    curriculum: { type: [String], default: [] },
    lessons: { type: [String], default: [] },
    modules: { type: [CourseModuleSchema], default: [] },
    outcomes: { type: [String], default: [] },
    techStack: { type: [String], default: [] },
    description: { type: String, default: '' },
    duration: { type: String, default: '' },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    published: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
);

CourseSchema.index({ published: 1, createdAt: -1 });
CourseSchema.index({ track: 1, published: 1, createdAt: -1 });

const Course = mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
export default Course;
