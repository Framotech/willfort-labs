import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  authMock,
  connectDBMock,
  courseFindOneMock,
  courseFindByIdMock,
  enrollmentFindMock,
  enrollmentFindOneMock,
  enrollmentCreateMock,
} = vi.hoisted(() => ({
  authMock: vi.fn(),
  connectDBMock: vi.fn().mockResolvedValue(undefined),
  courseFindOneMock: vi.fn(),
  courseFindByIdMock: vi.fn(),
  enrollmentFindMock: vi.fn(),
  enrollmentFindOneMock: vi.fn(),
  enrollmentCreateMock: vi.fn(),
}));

vi.mock('@clerk/nextjs/server', () => ({ auth: authMock }));
vi.mock('@/lib/db', () => ({ default: connectDBMock }));
vi.mock('@/models/Course', () => ({
  default: {
    findOne: courseFindOneMock,
    findById: courseFindByIdMock,
  },
}));
vi.mock('@/models/Enrollment', () => ({
  default: {
    find: enrollmentFindMock,
    findOne: enrollmentFindOneMock,
    create: enrollmentCreateMock,
  },
}));

import { PATCH as updateProgress } from '@/app/api/enrollments/[id]/progress/route';
import { GET as getEnrollments, POST as createEnrollment } from '@/app/api/enrollments/route';

describe('/api/enrollments learner isolation & progress', () => {
  beforeEach(() => {
    authMock.mockReset();
    courseFindOneMock.mockReset();
    courseFindByIdMock.mockReset();
    enrollmentFindMock.mockReset();
    enrollmentFindOneMock.mockReset();
    enrollmentCreateMock.mockReset();
  });

  it('rejects unauthenticated requests with 401', async () => {
    authMock.mockResolvedValue({ userId: null, sessionClaims: null });

    const getRes = await getEnrollments(
      new NextRequest('https://willfortlabs.com/api/enrollments'),
    );
    expect(getRes.status).toBe(401);

    const postRes = await createEnrollment(
      new NextRequest('https://willfortlabs.com/api/enrollments', {
        method: 'POST',
        body: JSON.stringify({ courseId: '507f1f77bcf86cd799439011' }),
      }),
    );
    expect(postRes.status).toBe(401);
  });

  it('scopes student GET /api/enrollments strictly to their own clerkUserId even with ?scope=all', async () => {
    authMock.mockResolvedValue({
      userId: 'user_student_42',
      sessionClaims: { publicMetadata: { role: 'student' } },
    });

    enrollmentFindMock.mockReturnValue({
      sort: vi.fn().mockReturnValue({
        populate: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    });

    const res = await getEnrollments(
      new NextRequest('https://willfortlabs.com/api/enrollments?scope=all'),
    );
    expect(res.status).toBe(200);
    expect(enrollmentFindMock).toHaveBeenCalledWith({ clerkUserId: 'user_student_42' });
  });

  it('prevents cross-student progress tampering by scoping PATCH to clerkUserId', async () => {
    authMock.mockResolvedValue({
      userId: 'user_student_attacker',
      sessionClaims: { publicMetadata: { role: 'student' } },
    });
    enrollmentFindOneMock.mockResolvedValue(null);

    const res = await updateProgress(
      new NextRequest(
        'https://willfortlabs.com/api/enrollments/507f1f77bcf86cd799439011/progress',
        {
          method: 'PATCH',
          body: JSON.stringify({ lessonId: 'lesson-1', completed: true }),
        },
      ),
      { params: Promise.resolve({ id: '507f1f77bcf86cd799439011' }) },
    );

    expect(res.status).toBe(404);
    expect(enrollmentFindOneMock).toHaveBeenCalledWith({
      _id: '507f1f77bcf86cd799439011',
      clerkUserId: 'user_student_attacker',
    });
  });

  it('issues completion status and certificateId when learner completes 100% of lessons', async () => {
    authMock.mockResolvedValue({
      userId: 'user_student_9',
      sessionClaims: { publicMetadata: { role: 'student' } },
    });

    const saveMock = vi.fn().mockResolvedValue(undefined);
    const enrollmentDoc = {
      _id: '507f1f77bcf86cd799439011',
      clerkUserId: 'user_student_9',
      courseId: '507f1f77bcf86cd799439022',
      status: 'active',
      completedLessonIds: [] as string[],
      progressPercent: 0,
      certificateId: '',
      completedAt: undefined as Date | undefined,
      save: saveMock,
      toObject() {
        return {
          status: this.status,
          completedLessonIds: this.completedLessonIds,
          progressPercent: this.progressPercent,
          certificateId: this.certificateId,
        };
      },
    };
    enrollmentFindOneMock.mockResolvedValue(enrollmentDoc);
    courseFindByIdMock.mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ lessons: ['Only Lesson'] }),
      }),
    });

    const res = await updateProgress(
      new NextRequest(
        'https://willfortlabs.com/api/enrollments/507f1f77bcf86cd799439011/progress',
        {
          method: 'PATCH',
          body: JSON.stringify({ lessonId: 'lesson-1', completed: true }),
        },
      ),
      { params: Promise.resolve({ id: '507f1f77bcf86cd799439011' }) },
    );

    expect(res.status).toBe(200);
    expect(saveMock).toHaveBeenCalledTimes(1);
    const body = (await res.json()) as {
      status: string;
      progressPercent: number;
      certificateId: string;
    };
    expect(body.status).toBe('completed');
    expect(body.progressPercent).toBe(100);
    expect(body.certificateId).toMatch(/^WFA-\d{4}-[A-F0-9]{8}$/);
  });
});
