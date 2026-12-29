import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { APP_ROLES, CONTENT_STAFF_ROLES } from '@/lib/rbac';
import { enrollmentCreateSchema } from '@/lib/schemas';
import Course from '@/models/Course';
import Enrollment from '@/models/Enrollment';

export async function GET(req: NextRequest) {
  const authCheck = await requireApiRole(APP_ROLES);
  if (!authCheck.ok) return authCheck.response;

  try {
    await connectDB();
    const scope = req.nextUrl.searchParams.get('scope');
    const isStaff = CONTENT_STAFF_ROLES.includes(authCheck.data.role);

    const filter = scope === 'all' && isStaff ? {} : { clerkUserId: authCheck.data.userId };

    const enrollments = await Enrollment.find(filter)
      .sort({ enrolledAt: -1 })
      .populate({
        path: 'courseId',
        select:
          'title slug thumbnail track level duration instructor enrollmentMode modules lessons curriculum introVideoUrl published',
      })
      .limit(100)
      .lean();

    return NextResponse.json(enrollments);
  } catch (error) {
    return apiError('Failed to fetch enrollments', 500, '/api/enrollments', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(APP_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, enrollmentCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();

    const course = await Course.findOne({
      _id: parsed.data.courseId,
      published: true,
    })
      .select('_id enrollmentStatus enrollmentMode price')
      .lean<{
        _id: unknown;
        enrollmentStatus?: string;
        enrollmentMode?: string;
        price?: number;
      } | null>();

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    if (course.enrollmentStatus === 'closed') {
      return NextResponse.json(
        { error: 'Enrollment is currently closed for this course' },
        { status: 400 },
      );
    }

    const isStaff = CONTENT_STAFF_ROLES.includes(authCheck.data.role);
    const targetUserId =
      isStaff && parsed.data.clerkUserId?.trim()
        ? parsed.data.clerkUserId.trim()
        : authCheck.data.userId;

    const existing = await Enrollment.findOne({
      clerkUserId: targetUserId,
      courseId: parsed.data.courseId,
    }).lean();

    if (existing) {
      return NextResponse.json(existing, { status: 200 });
    }

    const enrollment = await Enrollment.create({
      clerkUserId: targetUserId,
      courseId: parsed.data.courseId,
      status: 'active',
      paymentRef: parsed.data.paymentRef,
      completedLessonIds: [],
      progressPercent: 0,
      certificateId: '',
      enrolledAt: new Date(),
    });

    return NextResponse.json(enrollment, { status: 201 });
  } catch (error) {
    return apiError('Failed to enroll in course', 500, '/api/enrollments', error);
  }
}
