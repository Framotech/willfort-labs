import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { CONTENT_STAFF_ROLES, isStaffUser } from '@/lib/rbac';
import { courseUpdateSchema, slugify } from '@/lib/schemas';
import Course from '@/models/Course';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  try {
    await connectDB();
    const filter = (await isStaffUser()) ? { _id: id } : { _id: id, published: true };
    const course = await Course.findOne(filter).lean();
    if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(course);
  } catch (error) {
    return apiError('Failed to fetch course', 500, '/api/courses/[id]', error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, courseUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const payload = { ...parsed.data };
    if (!payload.slug && payload.title) {
      payload.slug = slugify(payload.title);
    }

    const course = await Course.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    }).lean();
    if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(course);
  } catch (error) {
    return apiError('Failed to update course', 500, '/api/courses/[id]', error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  try {
    await connectDB();
    const deleted = await Course.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) {
    return apiError('Failed to delete course', 500, '/api/courses/[id]', error);
  }
}
