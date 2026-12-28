import { describe, expect, it } from 'vitest';
import {
  courseCreateSchema,
  enrollmentCreateSchema,
  enrollmentProgressUpdateSchema,
  postCreateSchema,
  projectCreateSchema,
  teamMemberCreateSchema,
  workItemCreateSchema,
} from '@/lib/schemas';

describe('Phase 3 evolved and new platform schemas', () => {
  it('validates evolved Project, Post, and Course fields cleanly', () => {
    const project = projectCreateSchema.safeParse({
      name: 'Clinical Triage Engine',
      slug: 'clinical-triage-engine',
      image: '/media/hero-showcase.mp4',
      description: 'Bedside clinical decision support',
      domain: 'Health & Clinical',
      lifecycleStage: 'pilot',
      partnerName: 'Accra Medical Center',
      metrics: ['34% faster triage'],
      docsUrl: 'https://docs.willfortlabs.com/triage',
    });
    expect(project.success).toBe(true);

    const post = postCreateSchema.safeParse({
      title: 'Supply Chain Forecasting in Resource-Constrained Clinics',
      slug: 'supply-chain-forecasting',
      category: 'Article',
      researchType: 'Clinical Brief',
      domain: 'Supply Chain',
      abstract: 'Empirical evaluation of demand forecasting models.',
      citations: ['https://doi.org/10.1000/example'],
    });
    expect(post.success).toBe(true);

    const course = courseCreateSchema.safeParse({
      title: 'Production AI Engineering',
      track: 'Artificial Intelligence',
      enrollmentMode: 'native',
      currency: 'USD',
      price: 149,
      outcomes: ['Build RAG pipelines', 'Ship evaluated AI services'],
      modules: [
        {
          title: 'Module 1: Foundations',
          lessons: [
            {
              id: 'm1-l1',
              title: 'Evaluation Harness',
              videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
              duration: '14m',
              isPreview: true,
            },
          ],
        },
      ],
    });
    expect(course.success).toBe(true);
  });

  it('validates WorkItem, Enrollment, and TeamMember schemas and rejects bad IDs', () => {
    expect(
      workItemCreateSchema.safeParse({
        projectId: 'invalid-id',
        title: 'Ship milestone',
      }).success,
    ).toBe(false);

    expect(
      workItemCreateSchema.safeParse({
        projectId: '507f1f77bcf86cd799439011',
        title: 'Build RBAC audit suite',
        type: 'milestone',
        status: 'in_progress',
        priority: 'high',
      }).success,
    ).toBe(true);

    expect(
      enrollmentCreateSchema.safeParse({
        courseId: '507f1f77bcf86cd799439011',
        paymentRef: 'paystack_ref_001',
      }).success,
    ).toBe(true);

    expect(
      enrollmentProgressUpdateSchema.safeParse({ lessonId: 'm1-l1', completed: true }).success,
    ).toBe(true);

    expect(
      teamMemberCreateSchema.safeParse({
        name: 'Francis Amoako',
        role: 'founder_admin',
        title: 'Founder & Principal Systems Architect',
        specialties: ['Clinical PA', 'Health Data Science', 'Systems Engineering'],
        linkedin: 'https://www.linkedin.com/in/francisamoako',
      }).success,
    ).toBe(true);
  });
});
