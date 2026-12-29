import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseVideoSource } from '@/lib/video';

const {
  authMock,
  connectDBMock,
  enrollmentFindMock,
  enrollmentFindOneMock,
  lectureFindMock,
  lectureCreateMock,
  assignmentFindByIdMock,
  assignmentCreateMock,
  submissionUpsertMock,
  submissionUpdateMock,
} = vi.hoisted(() => ({
  authMock: vi.fn(),
  connectDBMock: vi.fn().mockResolvedValue(undefined),
  enrollmentFindMock: vi.fn(),
  enrollmentFindOneMock: vi.fn(),
  lectureFindMock: vi.fn(),
  lectureCreateMock: vi.fn(),
  assignmentFindByIdMock: vi.fn(),
  assignmentCreateMock: vi.fn(),
  submissionUpsertMock: vi.fn(),
  submissionUpdateMock: vi.fn(),
}));

vi.mock('@clerk/nextjs/server', () => ({ auth: authMock }));
vi.mock('@/lib/db', () => ({ default: connectDBMock }));
vi.mock('@/models/Enrollment', () => ({
  default: {
    find: enrollmentFindMock,
    findOne: enrollmentFindOneMock,
  },
}));
vi.mock('@/models/LectureRecording', () => ({
  default: {
    find: lectureFindMock,
    create: lectureCreateMock,
  },
}));
vi.mock('@/models/Assignment', () => ({
  default: {
    findById: assignmentFindByIdMock,
    create: assignmentCreateMock,
  },
}));
vi.mock('@/models/Submission', () => ({
  default: {
    findOneAndUpdate: submissionUpsertMock,
    findByIdAndUpdate: submissionUpdateMock,
  },
}));

import { POST as createAssignment } from '@/app/api/assignments/route';
import { GET as listLectures, POST as createLecture } from '@/app/api/lectures/route';
import { PATCH as gradeSubmission } from '@/app/api/submissions/[id]/route';
import { POST as createSubmission } from '@/app/api/submissions/route';

const COURSE_ID = '507f1f77bcf86cd799439011';
const OTHER_COURSE_ID = '507f1f77bcf86cd799439012';
const ASSIGNMENT_ID = '507f1f77bcf86cd799439033';
const SUBMISSION_ID = '507f1f77bcf86cd799439044';

describe('Panopto video parsing & Canvas LMS API contracts', () => {
  beforeEach(() => {
    process.env.ADMIN_USER_ID = 'user_founder_1';
    authMock.mockReset();
    enrollmentFindMock.mockReset();
    enrollmentFindOneMock.mockReset();
    lectureFindMock.mockReset();
    lectureCreateMock.mockReset();
    assignmentFindByIdMock.mockReset();
    assignmentCreateMock.mockReset();
    submissionUpsertMock.mockReset();
    submissionUpdateMock.mockReset();
  });

  it('parses Panopto Viewer links into embeddable Embed.aspx URLs', () => {
    const parsed = parseVideoSource(
      'https://willfort.hosted.panopto.com/Panopto/Pages/Viewer.aspx?id=abc-123-xyz',
    );
    expect(parsed.type).toBe('panopto');
    expect(parsed.embedUrl).toBe(
      'https://willfort.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=abc-123-xyz',
    );
    expect(parsed.providerId).toBe('abc-123-xyz');
  });

  it('blocks students from creating lectures or assignments and from viewing unenrolled courses', async () => {
    authMock.mockResolvedValue({
      userId: 'user_student_1',
      sessionClaims: { publicMetadata: { role: 'student' } },
    });

    const createLecRes = await createLecture(
      new NextRequest('https://willfortlabs.com/api/lectures', {
        method: 'POST',
        body: JSON.stringify({
          courseId: COURSE_ID,
          title: 'Week 1 Lecture',
          recordingUrl: 'https://willfort.hosted.panopto.com/Panopto/Pages/Embed.aspx?id=1',
        }),
      }),
    );
    expect(createLecRes.status).toBe(403);

    const createAsgRes = await createAssignment(
      new NextRequest('https://willfortlabs.com/api/assignments', {
        method: 'POST',
        body: JSON.stringify({
          courseId: COURSE_ID,
          title: 'Lab 1',
        }),
      }),
    );
    expect(createAsgRes.status).toBe(403);

    enrollmentFindMock.mockReturnValue({
      lean: vi.fn().mockResolvedValue([{ courseId: COURSE_ID }]),
    });

    const forbiddenLecRes = await listLectures(
      new NextRequest(`https://willfortlabs.com/api/lectures?courseId=${OTHER_COURSE_ID}`),
    );
    expect(forbiddenLecRes.status).toBe(403);
  });

  it('allows instructors to upload Panopto lectures and grade student submissions', async () => {
    authMock.mockResolvedValue({
      userId: 'user_instructor_1',
      sessionClaims: { publicMetadata: { role: 'instructor' } },
    });

    lectureCreateMock.mockResolvedValue({
      _id: '507f1f77bcf86cd799439055',
      courseId: COURSE_ID,
      title: 'Week 1 Recording',
      provider: 'panopto',
    });

    const createdRes = await createLecture(
      new NextRequest('https://willfortlabs.com/api/lectures', {
        method: 'POST',
        body: JSON.stringify({
          courseId: COURSE_ID,
          title: 'Week 1 Recording',
          provider: 'panopto',
          recordingUrl: 'https://willfort.hosted.panopto.com/Panopto/Pages/Viewer.aspx?id=123',
        }),
      }),
    );
    expect(createdRes.status).toBe(201);

    submissionUpdateMock.mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        _id: SUBMISSION_ID,
        status: 'graded',
        score: 94,
        feedback: 'Strong clinical synthesis.',
      }),
    });

    const gradedRes = await gradeSubmission(
      new NextRequest(`https://willfortlabs.com/api/submissions/${SUBMISSION_ID}`, {
        method: 'PATCH',
        body: JSON.stringify({ score: 94, feedback: 'Strong clinical synthesis.' }),
      }),
      { params: Promise.resolve({ id: SUBMISSION_ID }) },
    );
    expect(gradedRes.status).toBe(200);
  });

  it('allows enrolled students to submit assignments but blocks students from grading', async () => {
    authMock.mockResolvedValue({
      userId: 'user_student_2',
      sessionClaims: { publicMetadata: { role: 'student' } },
    });

    assignmentFindByIdMock.mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: ASSIGNMENT_ID,
          courseId: COURSE_ID,
          published: true,
        }),
      }),
    });
    enrollmentFindOneMock.mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ _id: 'enr_1' }),
      }),
    });
    submissionUpsertMock.mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        _id: SUBMISSION_ID,
        assignmentId: ASSIGNMENT_ID,
        clerkUserId: 'user_student_2',
        status: 'submitted',
      }),
    });

    const submitRes = await createSubmission(
      new NextRequest('https://willfortlabs.com/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          assignmentId: ASSIGNMENT_ID,
          submissionText: 'Completed case analysis.',
        }),
      }),
    );
    expect(submitRes.status).toBe(201);

    const studentGradeRes = await gradeSubmission(
      new NextRequest(`https://willfortlabs.com/api/submissions/${SUBMISSION_ID}`, {
        method: 'PATCH',
        body: JSON.stringify({ score: 100 }),
      }),
      { params: Promise.resolve({ id: SUBMISSION_ID }) },
    );
    expect(studentGradeRes.status).toBe(403);
  });
});
