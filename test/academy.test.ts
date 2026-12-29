import { describe, expect, it } from 'vitest';
import {
  calculateProgressPercent,
  flattenLessonIds,
  generateCertificateId,
  normalizeCourseModules,
} from '@/lib/academy';

describe('Academy LMS curriculum & progress helpers', () => {
  it('normalizes legacy flat lessons into a Core Curriculum module', () => {
    const modules = normalizeCourseModules({
      lessons: ['Setup', 'Architecture', 'Deployment'],
      introVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    });

    expect(modules).toHaveLength(1);
    expect(modules[0]?.title).toBe('Core Curriculum');
    expect(flattenLessonIds(modules)).toEqual(['lesson-1', 'lesson-2', 'lesson-3']);
    expect(modules[0]?.lessons[0]?.videoUrl).toContain('youtube.com');
  });

  it('prefers structured modules when present and calculates accurate progress', () => {
    const modules = normalizeCourseModules({
      modules: [
        {
          title: 'Foundations',
          lessons: [
            {
              id: 'm1-l1',
              title: 'Intro',
              videoUrl: '',
              content: '',
              duration: '10m',
              isPreview: true,
            },
            {
              id: 'm1-l2',
              title: 'Lab',
              videoUrl: '',
              content: '',
              duration: '20m',
              isPreview: false,
            },
          ],
        },
      ],
    });

    const ids = flattenLessonIds(modules);
    expect(calculateProgressPercent([], ids)).toBe(0);
    expect(calculateProgressPercent(['m1-l1'], ids)).toBe(50);
    expect(calculateProgressPercent(['m1-l1', 'm1-l2', 'unknown-id'], ids)).toBe(100);
  });

  it('generates deterministic Willfort Academy certificate IDs', () => {
    const certA = generateCertificateId('user_student_1', '507f1f77bcf86cd799439011');
    const certB = generateCertificateId('user_student_1', '507f1f77bcf86cd799439011');
    const certOther = generateCertificateId('user_student_2', '507f1f77bcf86cd799439011');

    expect(certA).toMatch(/^WFA-\d{4}-[A-F0-9]{8}$/);
    expect(certA).toBe(certB);
    expect(certA).not.toBe(certOther);
  });
});
