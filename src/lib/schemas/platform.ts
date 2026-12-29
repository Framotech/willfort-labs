import { z } from 'zod';
import {
  APP_ROLES,
  ASSIGNMENT_TYPES,
  ENROLLMENT_STATUSES,
  LECTURE_PROVIDERS,
  SUBMISSION_STATUSES,
  SUBMISSION_TYPES,
  WORK_ITEM_PRIORITIES,
  WORK_ITEM_STATUSES,
  WORK_ITEM_TYPES,
} from '@/lib/domain-constants';
import {
  optionalHttpUrlSchema,
  optionalMediaUrlSchema,
  requiredMediaUrlSchema,
  stringListSchema,
} from '@/lib/schemas/common';

const objectIdString = z
  .string()
  .trim()
  .regex(/^[a-f\d]{24}$/i, 'Invalid ObjectId');

export const workItemCreateSchema = z.object({
  projectId: objectIdString,
  title: z.string().trim().min(1, 'Title is required').max(250),
  description: z.string().trim().max(5000).optional().default(''),
  type: z.enum(WORK_ITEM_TYPES).optional().default('task'),
  status: z.enum(WORK_ITEM_STATUSES).optional().default('backlog'),
  priority: z.enum(WORK_ITEM_PRIORITIES).optional().default('medium'),
  assigneeId: z.string().trim().max(120).optional().default(''),
  dueDate: z.coerce.date().optional(),
});

export const workItemUpdateSchema = workItemCreateSchema.omit({ projectId: true }).partial();

export const enrollmentCreateSchema = z.object({
  courseId: objectIdString,
  paymentRef: z.string().trim().max(200).optional().default(''),
  clerkUserId: z.string().trim().max(120).optional(),
});

export const enrollmentProgressUpdateSchema = z.object({
  lessonId: z.string().trim().min(1).max(120),
  completed: z.boolean(),
});

export const enrollmentAdminUpdateSchema = z.object({
  status: z.enum(ENROLLMENT_STATUSES).optional(),
  paymentRef: z.string().trim().max(200).optional(),
  completedLessonIds: stringListSchema.optional(),
  progressPercent: z.coerce.number().min(0).max(100).optional(),
});

export const lectureCreateSchema = z.object({
  courseId: objectIdString,
  title: z.string().trim().min(1, 'Lecture title is required').max(250),
  description: z.string().trim().max(5000).optional().default(''),
  provider: z.enum(LECTURE_PROVIDERS).optional().default('panopto'),
  recordingUrl: requiredMediaUrlSchema,
  slidesUrl: optionalMediaUrlSchema.default(''),
  duration: z.string().trim().max(60).optional().default(''),
  moduleTitle: z.string().trim().max(200).optional().default(''),
  recordedAt: z.coerce.date().optional(),
  published: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(-1000).max(100000).optional().default(0),
});

export const lectureUpdateSchema = lectureCreateSchema.omit({ courseId: true }).partial();

export const assignmentCreateSchema = z.object({
  courseId: objectIdString,
  title: z.string().trim().min(1, 'Assignment title is required').max(250),
  instructions: z.string().trim().max(20000).optional().default(''),
  type: z.enum(ASSIGNMENT_TYPES).optional().default('assignment'),
  maxPoints: z.coerce.number().min(0).max(10000).optional().default(100),
  dueDate: z.coerce.date().optional(),
  submissionType: z.enum(SUBMISSION_TYPES).optional().default('any'),
  attachmentUrl: optionalMediaUrlSchema.default(''),
  published: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(-1000).max(100000).optional().default(0),
});

export const assignmentUpdateSchema = assignmentCreateSchema.omit({ courseId: true }).partial();

export const submissionCreateSchema = z
  .object({
    assignmentId: objectIdString,
    studentName: z.string().trim().max(150).optional().default(''),
    studentEmail: z.string().trim().max(254).optional().default(''),
    submissionText: z.string().trim().max(20000).optional().default(''),
    submissionUrl: optionalHttpUrlSchema.default(''),
    attachmentUrl: optionalMediaUrlSchema.default(''),
  })
  .refine(
    (data) =>
      Boolean(data.submissionText.trim() || data.submissionUrl.trim() || data.attachmentUrl.trim()),
    {
      message: 'Please provide a written response, a link, or an attachment to submit.',
      path: ['submissionText'],
    },
  );

export const submissionGradeSchema = z.object({
  score: z.coerce.number().min(0).max(10000).nullable().optional(),
  feedback: z.string().trim().max(5000).optional().default(''),
  status: z.enum(SUBMISSION_STATUSES).optional().default('graded'),
});

export const teamMemberCreateSchema = z.object({
  clerkUserId: z.string().trim().max(120).optional().default(''),
  name: z.string().trim().min(1, 'Name is required').max(150),
  role: z.enum(APP_ROLES).optional().default('team_member'),
  title: z.string().trim().min(1, 'Title is required').max(200),
  bio: z.string().trim().max(3000).optional().default(''),
  specialties: stringListSchema.optional().default([]),
  avatar: optionalMediaUrlSchema.default(''),
  linkedin: optionalHttpUrlSchema.default(''),
  github: optionalHttpUrlSchema.default(''),
  showOnAbout: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(-1000).max(100000).optional().default(0),
});

export const teamMemberUpdateSchema = teamMemberCreateSchema.partial();
