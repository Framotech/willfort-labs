import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { OPERATIONS_ROLES } from '@/lib/rbac';
import { leadUpdateSchema } from '@/lib/schemas';
import Lead from '@/models/Lead';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, leadUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const lead = await Lead.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    }).lean();
    if (!lead) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(lead);
  } catch (error) {
    return apiError('Failed to update lead', 500, '/api/leads/[id]', error);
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
    const deleted = await Lead.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) {
    return apiError('Failed to delete lead', 500, '/api/leads/[id]', error);
  }
}
