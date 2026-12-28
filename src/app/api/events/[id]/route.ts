import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { OPERATIONS_ROLES } from '@/lib/rbac';
import { eventUpdateSchema } from '@/lib/schemas';
import Event from '@/models/Event';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, eventUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const event = await Event.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    }).lean();
    if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(event);
  } catch (error) {
    return apiError('Failed to update event', 500, '/api/events/[id]', error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  try {
    await connectDB();
    const deleted = await Event.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) {
    return apiError('Failed to delete event', 500, '/api/events/[id]', error);
  }
}
