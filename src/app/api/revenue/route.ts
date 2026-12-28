import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { FOUNDER_ONLY_ROLES } from '@/lib/rbac';
import { revenueCreateSchema } from '@/lib/schemas';
import Revenue from '@/models/Revenue';

export async function GET() {
  const authCheck = await requireApiRole(FOUNDER_ONLY_ROLES);
  if (!authCheck.ok) return authCheck.response;

  try {
    await connectDB();
    const entries = await Revenue.find().sort({ date: -1 }).lean();
    return NextResponse.json(entries);
  } catch (error) {
    return apiError('Failed to fetch revenue', 500, '/api/revenue', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(FOUNDER_ONLY_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, revenueCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const entry = await Revenue.create(parsed.data);
    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    return apiError('Failed to create revenue entry', 500, '/api/revenue', error);
  }
}
