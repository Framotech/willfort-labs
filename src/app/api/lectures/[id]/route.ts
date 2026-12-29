import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { CONTENT_STAFF_ROLES } from '@/lib/rbac';
import { lectureUpdateSchema } from '@/lib/schemas';
import LectureRecording from '@/models/LectureRecording';

async function handleUpdate(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, lectureUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const updated = await LectureRecording.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) return NextResponse.json({ error: 'Lecture not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error) {
    return apiError('Failed to update lecture recording', 500, '/api/lectures/[id]', error);
  }
}

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleUpdate(req, context);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleUpdate(req, context);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  try {
    await connectDB();
    const deleted = await LectureRecording.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Lecture not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) {
    return apiError('Failed to delete lecture recording', 500, '/api/lectures/[id]', error);
  }
}
