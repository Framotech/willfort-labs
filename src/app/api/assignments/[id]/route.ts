import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { CONTENT_STAFF_ROLES } from '@/lib/rbac';
import { assignmentUpdateSchema } from '@/lib/schemas';
import Assignment from '@/models/Assignment';

async function handleUpdate(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, assignmentUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const updated = await Assignment.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error) {
    return apiError('Failed to update assignment', 500, '/api/assignments/[id]', error);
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
    const deleted = await Assignment.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) {
    return apiError('Failed to delete assignment', 500, '/api/assignments/[id]', error);
  }
}
