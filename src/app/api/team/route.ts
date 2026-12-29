import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { FOUNDER_ONLY_ROLES, isStaffUser } from '@/lib/rbac';
import { teamMemberCreateSchema } from '@/lib/schemas';
import TeamMember from '@/models/TeamMember';

export async function GET() {
  try {
    await connectDB();
    const filter = (await isStaffUser()) ? {} : { showOnAbout: true };
    const members = await TeamMember.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    return NextResponse.json(members);
  } catch (error) {
    return apiError('Failed to fetch team members', 500, '/api/team', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(FOUNDER_ONLY_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, teamMemberCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const member = await TeamMember.create(parsed.data);
    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return apiError('Failed to create team member', 500, '/api/team', error);
  }
}
