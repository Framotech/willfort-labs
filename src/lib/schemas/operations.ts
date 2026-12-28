import { z } from 'zod';
import {
  optionalHttpUrlSchema,
  optionalMediaUrlSchema,
  stringListSchema,
} from '@/lib/schemas/common';
import { DEAL_STAGES, INQUIRY_TYPES, REVENUE_CATEGORIES } from '@/lib/domain-constants';

export const contactCreateSchema = z.object({
  name: z.string().trim().min(2, 'Name too short').max(150),
  email: z.string().trim().email('Invalid email').max(254).toLowerCase(),
  organization: z.string().trim().max(200).optional().default(''),
  inquiryType: z.enum(INQUIRY_TYPES).optional().default('general'),
  subject: z.string().trim().max(250).optional().default('No Subject'),
  message: z.string().trim().min(10, 'Message too short').max(5000),
});

export const leadUpdateSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  email: z.string().trim().email().max(254).toLowerCase().optional(),
  organization: z.string().trim().max(200).optional(),
  subject: z.string().trim().max(250).optional(),
  message: z.string().trim().min(1).max(5000).optional(),
  source: z.string().trim().max(100).optional(),
  inquiryType: z.enum(INQUIRY_TYPES).optional(),
  stage: z.enum(DEAL_STAGES).optional(),
  assignedTo: z.string().trim().max(120).optional(),
  status: z.enum(['new', 'read', 'replied', 'archived']).optional(),
});

export const revenueCreateSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(250),
  amount: z.coerce.number().min(0, 'Amount cannot be negative').max(1000000000),
  currency: z.string().trim().min(3).max(10).default('USD'),
  category: z.enum(REVENUE_CATEGORIES).default('solutions'),
  client: z.string().trim().max(200).optional(),
  project: z.string().trim().max(200).optional(),
  status: z.enum(['received', 'pending', 'overdue']).default('pending'),
  date: z.coerce.date().optional(),
  notes: z.string().trim().max(5000).optional(),
});

export const revenueUpdateSchema = revenueCreateSchema.partial();

export const skillCreateSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required').max(120),
  category: z.string().trim().min(1, 'Category is required').max(120),
  level: z.coerce.number().int().min(1).max(5).default(3),
  icon: z.string().trim().max(250).optional(),
  order: z.coerce.number().int().min(-1000).max(100000).optional(),
});

export const skillUpdateSchema = skillCreateSchema.partial();

export const experienceCreateSchema = z.object({
  role: z.string().trim().min(1, 'Role is required').max(200),
  company: z.string().trim().min(1, 'Company is required').max(200),
  location: z.string().trim().max(200).optional(),
  startDate: z.string().trim().min(1, 'Start date is required').max(100),
  endDate: z.string().trim().max(100).optional(),
  highlights: stringListSchema.optional(),
  technologies: stringListSchema.optional(),
  current: z.boolean().optional(),
  order: z.coerce.number().int().min(-1000).max(100000).optional(),
});

export const experienceUpdateSchema = experienceCreateSchema.partial();

export const testimonialCreateSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(150),
    role: z.string().trim().min(1, 'Role is required').max(150),
    company: z.string().trim().max(150).optional().default(''),
    quote: z.string().trim().max(2000).optional(),
    message: z.string().trim().max(2000).optional(),
    rating: z.coerce.number().int().min(1).max(5).default(5),
    avatar: optionalMediaUrlSchema.default(''),
  })
  .refine((data) => Boolean((data.message || data.quote || '').trim().length >= 5), {
    message: 'Testimonial message must be at least 5 characters',
    path: ['message'],
  });

export const testimonialUpdateSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  role: z.string().trim().min(1).max(150).optional(),
  company: z.string().trim().max(150).optional(),
  avatar: optionalMediaUrlSchema,
  rating: z.coerce.number().int().min(1).max(5).optional(),
  message: z.string().trim().min(1).max(2000).optional(),
  approved: z.boolean().optional(),
  featured: z.boolean().optional(),
  order: z.coerce.number().int().min(-1000).max(100000).optional(),
});

export const siteConfigUpdateSchema = z.object({
  name: z.string().trim().max(150).optional(),
  title: z.string().trim().max(250).optional(),
  bio: z.string().trim().max(3000).optional(),
  email: z.string().trim().email('Invalid email').max(254).or(z.literal('')).optional(),
  location: z.string().trim().max(200).optional(),
  availability: z.string().trim().max(100).optional(),
  avatar: optionalMediaUrlSchema,
  resume: optionalMediaUrlSchema,
  github: optionalHttpUrlSchema,
  twitter: optionalHttpUrlSchema,
  linkedin: z.string().trim().max(500).optional(),
  youtube: optionalHttpUrlSchema,
  website: optionalHttpUrlSchema,
  theme: z.enum(['light', 'dark', 'system']).optional(),
  seoTitle: z.string().trim().max(200).optional(),
  seoDesc: z.string().trim().max(500).optional(),
  ogImage: optionalMediaUrlSchema,
  showBlog: z.boolean().optional(),
  showVideos: z.boolean().optional(),
  showCourses: z.boolean().optional(),
  showHireMe: z.boolean().optional(),
});
