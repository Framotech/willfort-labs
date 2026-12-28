import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { isStaffUser, OPERATIONS_ROLES } from '@/lib/rbac';
import { studioCreateSchema } from '@/lib/schemas';
import Studio from '@/models/Studio';

export async function GET() {
  try {
    await connectDB();
    const filter = (await isStaffUser()) ? {} : { published: true };
    const items = await Studio.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (error) {
    return apiError('Failed to fetch studio work', 500, '/api/studio', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, studioCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const item = await Studio.create(parsed.data);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return apiError('Failed to create studio item', 500, '/api/studio', error);
  }
}
