import { z } from 'zod';
import { APP_ROLES } from '@/lib/rbac';
import {
  optionalHttpUrlSchema,
  optionalMediaUrlSchema,
  stringListSchema,
} from '@/lib/schemas/common';
import {
  ENROLLMENT_STATUSES,
  WORK_ITEM_PRIORITIES,
  WORK_ITEM_STATUSES,
  WORK_ITEM_TYPES,
} from '@/lib/domain-constants';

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
