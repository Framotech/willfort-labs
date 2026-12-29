import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { OPERATIONS_ROLES } from '@/lib/rbac';
import { workItemUpdateSchema } from '@/lib/schemas';
import WorkItem from '@/models/WorkItem';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  try {
    await connectDB();
    const item = await WorkItem.findById(id).lean();
    if (!item) return NextResponse.json({ error: 'Work item not found' }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    return apiError('Failed to fetch work item', 500, '/api/work-items/[id]', error);
  }
}

async function handleUpdate(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, workItemUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const updated = await WorkItem.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) return NextResponse.json({ error: 'Work item not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error) {
    return apiError('Failed to update work item', 500, '/api/work-items/[id]', error);
  }
}

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleUpdate(req, context);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  return handleUpdate(req, context);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  try {
    await connectDB();
    const deleted = await WorkItem.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Work item not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) {
    return apiError('Failed to delete work item', 500, '/api/work-items/[id]', error);
  }
}
