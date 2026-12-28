import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { CONTENT_STAFF_ROLES, isStaffUser } from '@/lib/rbac';
import { courseCreateSchema, slugify } from '@/lib/schemas';
import Course from '@/models/Course';

export async function GET() {
  try {
    await connectDB();
    const filter = (await isStaffUser()) ? {} : { published: true };
    const courses = await Course.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(courses);
  } catch (error) {
    return apiError('Failed to fetch courses', 500, '/api/courses', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, courseCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const payload = {
      ...parsed.data,
      slug: parsed.data.slug?.trim() || slugify(parsed.data.title),
    };
    const course = await Course.create(payload);
    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    return apiError('Failed to create course', 500, '/api/courses', error);
  }
}
