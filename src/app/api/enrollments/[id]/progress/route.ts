import { NextRequest, NextResponse } from 'next/server';
import {
  calculateProgressPercent,
  flattenLessonIds,
  generateCertificateId,
  normalizeCourseModules,
} from '@/lib/academy';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { APP_ROLES } from '@/lib/rbac';
import { enrollmentProgressUpdateSchema } from '@/lib/schemas';
import Course, { type ICourseModule } from '@/models/Course';
import Enrollment from '@/models/Enrollment';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(APP_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, enrollmentProgressUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();

    const enrollment = await Enrollment.findOne({
      _id: id,
      clerkUserId: authCheck.data.userId,
    });

    if (!enrollment) {
      return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 });
    }

    const course = await Course.findById(enrollment.courseId)
      .select('modules lessons curriculum introVideoUrl')
      .lean<{
        modules?: ICourseModule[];
        lessons?: string[];
        curriculum?: string[];
        introVideoUrl?: string;
      } | null>();

    const normalizedModules = course ? normalizeCourseModules(course) : [];
    const validLessonIds = flattenLessonIds(normalizedModules);

    const currentCompleted = new Set<string>(
      Array.isArray(enrollment.completedLessonIds) ? enrollment.completedLessonIds : [],
    );

    if (parsed.data.completed) {
      currentCompleted.add(parsed.data.lessonId);
    } else {
      currentCompleted.delete(parsed.data.lessonId);
    }

    const completedLessonIds = [...currentCompleted];
    const progressPercent = calculateProgressPercent(completedLessonIds, validLessonIds);

    enrollment.completedLessonIds = completedLessonIds;
    enrollment.progressPercent = progressPercent;

    if (progressPercent === 100) {
      enrollment.status = 'completed';
      if (!enrollment.completedAt) {
        enrollment.completedAt = new Date();
      }
      if (!enrollment.certificateId) {
        enrollment.certificateId = generateCertificateId(
          authCheck.data.userId,
          String(enrollment.courseId),
        );
      }
    } else if (enrollment.status === 'completed') {
      enrollment.status = 'active';
    }

    await enrollment.save();

    return NextResponse.json(enrollment.toObject());
  } catch (error) {
    return apiError(
      'Failed to update lesson progress',
      500,
      '/api/enrollments/[id]/progress',
      error,
    );
  }
}
