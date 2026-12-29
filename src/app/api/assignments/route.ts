import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { parsePaginationParams } from '@/lib/pagination';
import { APP_ROLES, CONTENT_STAFF_ROLES } from '@/lib/rbac';
import { assignmentCreateSchema } from '@/lib/schemas';
import Assignment from '@/models/Assignment';
import Enrollment from '@/models/Enrollment';

export async function GET(req: NextRequest) {
  const authCheck = await requireApiRole(APP_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get('courseId')?.trim();
  if (courseId) {
    const invalidId = validateObjectId(courseId);
    if (invalidId) return invalidId;
  }

  try {
    await connectDB();
    const isStaff = CONTENT_STAFF_ROLES.includes(authCheck.data.role);
    const filter: Record<string, unknown> = {};

    if (isStaff) {
      if (courseId) filter.courseId = courseId;
    } else {
      const enrollments = await Enrollment.find(
        { clerkUserId: authCheck.data.userId, status: { $ne: 'cancelled' } },
        { courseId: 1 },
      ).lean<Array<{ courseId: unknown }>>();
      const enrolledIds = enrollments.map((e) => String(e.courseId));

      if (courseId) {
        if (!enrolledIds.includes(courseId)) {
          return NextResponse.json({ error: 'Not enrolled in this course' }, { status: 403 });
        }
        filter.courseId = courseId;
      } else {
        filter.courseId = { $in: enrolledIds };
      }
      filter.published = true;
    }

    const { limit, skip } = parsePaginationParams(searchParams, 100);
    const assignments = await Assignment.find(filter)
      .sort({ dueDate: 1, order: 1, createdAt: -1 })
      .populate({ path: 'courseId', select: 'title slug track' })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json(assignments);
  } catch (error) {
    return apiError('Failed to load assignments', 500, '/api/assignments', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, assignmentCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const assignment = await Assignment.create(parsed.data);
    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    return apiError('Failed to create assignment', 500, '/api/assignments', error);
  }
}
