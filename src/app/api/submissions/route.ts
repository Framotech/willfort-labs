import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { parsePaginationParams } from '@/lib/pagination';
import { APP_ROLES, CONTENT_STAFF_ROLES } from '@/lib/rbac';
import { submissionCreateSchema } from '@/lib/schemas';
import Assignment from '@/models/Assignment';
import Enrollment from '@/models/Enrollment';
import Submission from '@/models/Submission';

export async function GET(req: NextRequest) {
  const authCheck = await requireApiRole(APP_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope');
  const courseId = searchParams.get('courseId')?.trim();
  const assignmentId = searchParams.get('assignmentId')?.trim();

  if (courseId) {
    const invalidId = validateObjectId(courseId);
    if (invalidId) return invalidId;
  }
  if (assignmentId) {
    const invalidId = validateObjectId(assignmentId);
    if (invalidId) return invalidId;
  }

  try {
    await connectDB();
    const isStaff = CONTENT_STAFF_ROLES.includes(authCheck.data.role);
    const filter: Record<string, unknown> =
      scope === 'all' && isStaff ? {} : { clerkUserId: authCheck.data.userId };

    if (courseId) filter.courseId = courseId;
    if (assignmentId) filter.assignmentId = assignmentId;

    const { limit, skip } = parsePaginationParams(searchParams, 100);
    const submissions = await Submission.find(filter)
      .sort({ submittedAt: -1 })
      .populate({ path: 'assignmentId', select: 'title maxPoints dueDate type' })
      .populate({ path: 'courseId', select: 'title slug track' })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json(submissions);
  } catch (error) {
    return apiError('Failed to load submissions', 500, '/api/submissions', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(APP_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, submissionCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const assignment = await Assignment.findById(parsed.data.assignmentId)
      .select('_id courseId published')
      .lean<{ _id: unknown; courseId: unknown; published?: boolean } | null>();

    if (!assignment || !assignment.published) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
    }

    const isStaff = CONTENT_STAFF_ROLES.includes(authCheck.data.role);
    if (!isStaff) {
      const enrolled = await Enrollment.findOne({
        clerkUserId: authCheck.data.userId,
        courseId: assignment.courseId,
        status: { $ne: 'cancelled' },
      })
        .select('_id')
        .lean();

      if (!enrolled) {
        return NextResponse.json(
          { error: 'You must be enrolled in this course to submit an assignment' },
          { status: 403 },
        );
      }
    }

    const submission = await Submission.findOneAndUpdate(
      {
        assignmentId: assignment._id,
        clerkUserId: authCheck.data.userId,
      },
      {
        $set: {
          courseId: assignment.courseId,
          studentName: parsed.data.studentName,
          studentEmail: parsed.data.studentEmail,
          submissionText: parsed.data.submissionText,
          submissionUrl: parsed.data.submissionUrl,
          attachmentUrl: parsed.data.attachmentUrl,
          status: 'submitted',
          submittedAt: new Date(),
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();

    return NextResponse.json(submission, { status: 201 });
  } catch (error) {
    return apiError('Failed to submit assignment', 500, '/api/submissions', error);
  }
}
