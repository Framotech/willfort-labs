import { z } from 'zod';
import {
  optionalHttpUrlSchema,
  optionalMediaUrlSchema,
  requiredMediaUrlSchema,
  stringListSchema,
} from '@/lib/schemas/common';
import {
  ACADEMY_TRACKS,
  ENROLLMENT_MODES,
  LIFECYCLE_STAGES,
  RESEARCH_TYPES,
  SOLUTION_DOMAINS,
} from '@/lib/domain-constants';

const courseLessonSchema = z.object({
  id: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(250),
  videoUrl: optionalMediaUrlSchema.default(''),
  content: z.string().max(50000).optional().default(''),
  duration: z.string().trim().max(60).optional().default(''),
  isPreview: z.boolean().optional().default(false),
});

const courseModuleSchema = z.object({
  title: z.string().trim().min(1).max(250),
  lessons: z.array(courseLessonSchema).max(100).default([]),
});

export const projectCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200),
  slug: z.string().trim().min(1, 'Slug is required').max(200),
  image: requiredMediaUrlSchema,
  description: z.string().trim().min(1, 'Description is required').max(5000),
  caseStudy: z.string().trim().max(50000).optional(),
  githubLink: optionalHttpUrlSchema,
  liveLink: optionalHttpUrlSchema,
  techStack: stringListSchema.optional(),
  status: z.enum(['running', 'exited', 'paused']).optional(),
  port: z.string().trim().max(64).optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  order: z.coerce.number().int().min(-1000).max(100000).optional(),
  division: z.string().trim().max(120).optional(),
  domain: z.enum(SOLUTION_DOMAINS).optional(),
  lifecycleStage: z.enum(LIFECYCLE_STAGES).optional(),
  ownerId: z.string().trim().max(120).optional(),
  assigneeIds: stringListSchema.optional(),
  partnerName: z.string().trim().max(200).optional(),
  architectureSummary: z.string().trim().max(20000).optional(),
  metrics: stringListSchema.optional(),
  docsUrl: optionalHttpUrlSchema,
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const postCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(300),
  slug: z.string().trim().min(1, 'Slug is required').max(200),
  body: z.string().max(100000).optional(),
  coverImage: optionalMediaUrlSchema,
  category: z.enum(['Blog', 'Event', 'Hackathon', 'Article']),
  externalLink: optionalHttpUrlSchema,
  published: z.boolean().optional(),
  tags: stringListSchema.optional(),
  readTime: z.coerce.number().int().min(0).max(600).optional(),
  researchType: z.enum(RESEARCH_TYPES).optional(),
  domain: z.string().trim().max(150).optional(),
  abstract: z.string().trim().max(3000).optional(),
  authorId: z.string().trim().max(120).optional(),
  citations: stringListSchema.optional(),
});

export const postUpdateSchema = postCreateSchema.partial();

export const courseCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(250),
  slug: z.string().trim().max(200).optional(),
  thumbnail: optionalMediaUrlSchema,
  bannerImage: optionalMediaUrlSchema,
  price: z.coerce.number().min(0).max(1000000).optional(),
  currency: z.string().trim().min(3).max(10).optional(),
  link: optionalHttpUrlSchema,
  instructor: z.string().trim().max(150).optional(),
  instructorId: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  track: z.enum(ACADEMY_TRACKS).optional(),
  enrollmentMode: z.enum(ENROLLMENT_MODES).optional(),
  introVideoUrl: optionalMediaUrlSchema,
  enrollmentStatus: z.enum(['open', 'waitlist', 'closed']).optional(),
  curriculum: stringListSchema.optional(),
  lessons: stringListSchema.optional(),
  modules: z.array(courseModuleSchema).max(50).optional(),
  outcomes: stringListSchema.optional(),
  techStack: stringListSchema.optional(),
  description: z.string().trim().max(10000).optional(),
  duration: z.string().trim().max(100).optional(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional(),
  published: z.boolean().optional(),
  tags: stringListSchema.optional(),
});

export const courseUpdateSchema = courseCreateSchema.partial();

export const videoCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(250),
  youtubeId: z.string().trim().max(200).optional(),
  sourceType: z.enum(['youtube', 'vimeo', 'mp4', 'external']).optional(),
  sourceUrl: z
    .string()
    .trim()
    .max(2048)
    .refine(
      (val) =>
        val === '' ||
        /^[a-zA-Z0-9_-]{11}$/.test(val) ||
        /^https?:\/\/.+/i.test(val) ||
        (val.startsWith('/') && !val.startsWith('//')),
      { message: 'Video source must be a valid URL, YouTube ID, or relative asset path' },
    )
    .optional(),
  thumbnailUrl: optionalMediaUrlSchema,
  category: z.string().trim().max(120).optional(),
  description: z.string().trim().max(5000).optional(),
  duration: z.string().trim().max(60).optional(),
  isFeatured: z.boolean().optional(),
  published: z.boolean().optional(),
  views: z.coerce.number().int().min(0).optional(),
});

export const videoUpdateSchema = videoCreateSchema.partial();

export const eventCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(250),
  description: z.string().trim().max(10000).optional(),
  type: z.enum(['hackathon', 'contest', 'workshop', 'live', 'community', 'competition']),
  coverImage: optionalMediaUrlSchema,
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  location: z.string().trim().max(250).optional(),
  isOnline: z.boolean().optional(),
  registrationLink: optionalHttpUrlSchema,
  prize: z.string().trim().max(250).optional(),
  tags: stringListSchema.optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  status: z.enum(['upcoming', 'ongoing', 'ended']).optional(),
});

export const eventUpdateSchema = eventCreateSchema.partial();

export const studioCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(250),
  description: z.string().trim().max(10000).optional(),
  category: z.enum(['UI Design', 'Web Graphics', 'Branding', 'Motion']),
  tools: stringListSchema.optional(),
  coverImage: optionalMediaUrlSchema,
  images: z
    .array(
      z
        .string()
        .trim()
        .max(2048)
        .refine(
          (val) => /^https?:\/\/.+/i.test(val) || (val.startsWith('/') && !val.startsWith('//')),
          { message: 'Each image must be a valid URL or relative asset path' },
        ),
    )
    .max(50)
    .optional(),
  figmaLink: optionalHttpUrlSchema,
  behanceLink: optionalHttpUrlSchema,
  dribbbleLink: optionalHttpUrlSchema,
  liveLink: optionalHttpUrlSchema,
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  order: z.coerce.number().int().min(-1000).max(100000).optional(),
});

export const studioUpdateSchema = studioCreateSchema.partial();
