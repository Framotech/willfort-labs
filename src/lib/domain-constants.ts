export const APP_ROLES = ['founder_admin', 'team_member', 'instructor', 'student'] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const SOLUTION_DOMAINS = [
  'Health & Clinical',
  'Scientific Tools',
  'AI & ML',
  'Supply Chain',
  'IoT & Edge',
  'Enterprise Systems',
] as const;

export const LIFECYCLE_STAGES = [
  'ideation',
  'research',
  'prototype',
  'pilot',
  'production',
] as const;

export const RESEARCH_TYPES = [
  'Research Paper',
  'Technical Report',
  'Clinical Brief',
  'Architecture Note',
  'Field Study',
  'Announcement',
] as const;

export const ACADEMY_TRACKS = [
  'Software Development',
  'Engineering',
  'Artificial Intelligence',
  'Machine Learning & Data Science',
  'Internet of Things',
  'Technology Enterprises',
] as const;

export const ENROLLMENT_MODES = ['free', 'external', 'native', 'cohort'] as const;

export const INQUIRY_TYPES = [
  'partnership',
  'solution',
  'research',
  'academy',
  'advisory',
  'general',
] as const;

export const DEAL_STAGES = ['new', 'qualified', 'proposal', 'active', 'won', 'archived'] as const;

export const REVENUE_CATEGORIES = [
  'academy',
  'solutions',
  'research_grant',
  'advisory',
  'saas',
  'freelance',
  'course',
  'consulting',
  'other',
] as const;

export const WORK_ITEM_TYPES = ['milestone', 'task', 'bug', 'experiment'] as const;
export const WORK_ITEM_STATUSES = ['backlog', 'in_progress', 'review', 'done'] as const;
export const WORK_ITEM_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

export const ENROLLMENT_STATUSES = ['active', 'completed', 'cancelled'] as const;

export const LECTURE_PROVIDERS = ['panopto', 'youtube', 'vimeo', 'mp4', 'external'] as const;
export const ASSIGNMENT_TYPES = ['assignment', 'lab', 'project', 'quiz'] as const;
export const SUBMISSION_TYPES = ['any', 'url', 'text', 'file'] as const;
export const SUBMISSION_STATUSES = ['submitted', 'graded', 'returned'] as const;

export type SolutionDomain = (typeof SOLUTION_DOMAINS)[number];
export type LifecycleStage = (typeof LIFECYCLE_STAGES)[number];
export type ResearchType = (typeof RESEARCH_TYPES)[number];
export type AcademyTrack = (typeof ACADEMY_TRACKS)[number];
export type EnrollmentMode = (typeof ENROLLMENT_MODES)[number];
export type InquiryType = (typeof INQUIRY_TYPES)[number];
export type DealStage = (typeof DEAL_STAGES)[number];
export type RevenueCategory = (typeof REVENUE_CATEGORIES)[number];
export type WorkItemType = (typeof WORK_ITEM_TYPES)[number];
export type WorkItemStatus = (typeof WORK_ITEM_STATUSES)[number];
export type WorkItemPriority = (typeof WORK_ITEM_PRIORITIES)[number];
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];
export type LectureProvider = (typeof LECTURE_PROVIDERS)[number];
export type AssignmentType = (typeof ASSIGNMENT_TYPES)[number];
export type SubmissionType = (typeof SUBMISSION_TYPES)[number];
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];
