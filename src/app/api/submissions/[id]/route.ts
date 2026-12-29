import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { CONTENT_STAFF_ROLES } from '@/lib/rbac';
import { submissionGradeSchema } from '@/lib/schemas';
import Submission from '@/models/Submission';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, submissionGradeSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const updated = await Submission.findByIdAndUpdate(
      id,
      {
        $set: {
          score: parsed.data.score ?? null,
          feedback: parsed.data.feedback,
          status: parsed.data.status,
          gradedAt: new Date(),
          gradedBy: authCheck.data.userId,
        },
      },
      { new: true, runValidators: true },
    ).lean();

    if (!updated) return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error) {
    return apiError('Failed to grade submission', 500, '/api/submissions/[id]', error);
  }
}
