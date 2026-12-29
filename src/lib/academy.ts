import { createHash } from 'node:crypto';
import type { ICourseLesson, ICourseModule } from '@/models/Course';

export interface NormalizedCourseModule {
  title: string;
  lessons: ICourseLesson[];
}

/**
 * Unifies structured `modules[].lessons` with legacy flat `lessons[]` / `curriculum[]`
 * so both new LMS courses and existing database records render cleanly in the syllabus & player.
 */
export function normalizeCourseModules(course: {
  modules?: ICourseModule[] | null;
  lessons?: string[] | null;
  curriculum?: string[] | null;
  introVideoUrl?: string | null;
}): NormalizedCourseModule[] {
  if (Array.isArray(course.modules) && course.modules.length > 0) {
    return course.modules.map((mod, modIndex) => ({
      title: mod.title || `Module ${modIndex + 1}`,
      lessons: (Array.isArray(mod.lessons) ? mod.lessons : []).map((lesson, lessonIndex) => ({
        id: lesson.id || `m${modIndex + 1}-l${lessonIndex + 1}`,
        title: lesson.title || `Lesson ${lessonIndex + 1}`,
        videoUrl: lesson.videoUrl || '',
        content: lesson.content || '',
        duration: lesson.duration || '',
        isPreview: Boolean(lesson.isPreview),
      })),
    }));
  }

  const fallbackTitles =
    Array.isArray(course.lessons) && course.lessons.length > 0
      ? course.lessons
      : Array.isArray(course.curriculum) && course.curriculum.length > 0
        ? course.curriculum
        : [];

  if (fallbackTitles.length === 0) return [];

  return [
    {
      title: 'Core Curriculum',
      lessons: fallbackTitles.map((title, idx) => ({
        id: `lesson-${idx + 1}`,
        title,
        videoUrl: idx === 0 ? course.introVideoUrl || '' : '',
        content: '',
        duration: '',
        isPreview: idx === 0,
      })),
    },
  ];
}

export function flattenLessonIds(modules: readonly NormalizedCourseModule[]): string[] {
  return modules.flatMap((mod) => mod.lessons.map((lesson) => lesson.id));
}

export function calculateProgressPercent(
  completedLessonIds: readonly string[],
  validLessonIds: readonly string[],
): number {
  if (validLessonIds.length === 0) {
    return completedLessonIds.length > 0 ? 100 : 0;
  }
  const validSet = new Set(validLessonIds);
  const completedValidCount = new Set(
    completedLessonIds.filter((lessonId) => validSet.has(lessonId)),
  ).size;
  return Math.min(100, Math.round((completedValidCount / validLessonIds.length) * 100));
}

export function generateCertificateId(clerkUserId: string, courseId: string): string {
  const year = new Date().getUTCFullYear();
  const digest = createHash('sha256')
    .update(`${clerkUserId}:${courseId}`)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
  return `WFA-${year}-${digest}`;
}
