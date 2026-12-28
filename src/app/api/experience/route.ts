import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { OPERATIONS_ROLES } from '@/lib/rbac';
import { experienceCreateSchema } from '@/lib/schemas';
import Experience from '@/models/Experience';

export async function GET() {
  try {
    await connectDB();
    const items = await Experience.find().sort({ order: 1 }).lean();
    return NextResponse.json(items);
  } catch (error) {
    return apiError('Failed to fetch experience', 500, '/api/experience', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, experienceCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const item = await Experience.create(parsed.data);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return apiError('Failed to create experience', 500, '/api/experience', error);
  }
}
