import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { isStaffUser, OPERATIONS_ROLES } from '@/lib/rbac';
import { projectUpdateSchema } from '@/lib/schemas';
import Project from '@/models/Project';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  try {
    await connectDB();
    const filter = (await isStaffUser()) ? { _id: id } : { _id: id, published: true };
    const project = await Project.findOne(filter).lean();
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(project);
  } catch (error) {
    return apiError('Failed to fetch project', 500, '/api/projects/[id]', error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, projectUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const project = await Project.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    }).lean();
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(project);
  } catch (error) {
    return apiError('Failed to update project', 500, '/api/projects/[id]', error);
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
    const deleted = await Project.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error) {
    return apiError('Failed to delete project', 500, '/api/projects/[id]', error);
  }
}
