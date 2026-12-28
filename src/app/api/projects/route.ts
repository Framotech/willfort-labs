import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { isStaffUser, OPERATIONS_ROLES } from '@/lib/rbac';
import { projectCreateSchema } from '@/lib/schemas';
import Project from '@/models/Project';

export async function GET() {
  try {
    await connectDB();
    const filter = (await isStaffUser()) ? {} : { published: true };
    const projects = await Project.find(filter).sort({ order: 1 }).lean();
    return NextResponse.json(projects);
  } catch (error) {
    return apiError('Failed to fetch projects', 500, '/api/projects', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, projectCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const project = await Project.create(parsed.data);
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    return apiError('Failed to create project', 500, '/api/projects', error);
  }
}
