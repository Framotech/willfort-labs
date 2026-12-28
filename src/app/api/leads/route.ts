import { NextResponse } from 'next/server';
import { apiError, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { OPERATIONS_ROLES } from '@/lib/rbac';
import Lead from '@/models/Lead';

export async function GET() {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  try {
    await connectDB();
    const leads = await Lead.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(leads);
  } catch (error) {
    return apiError('Failed to fetch leads', 500, '/api/leads', error);
  }
}
