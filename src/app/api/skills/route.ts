import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { OPERATIONS_ROLES } from '@/lib/rbac';
import { skillCreateSchema } from '@/lib/schemas';
import Skill from '@/models/Skill';

export async function GET() {
  try {
    await connectDB();
    const skills = await Skill.find().sort({ order: 1 }).lean();
    return NextResponse.json(skills);
  } catch (error) {
    return apiError('Failed to fetch skills', 500, '/api/skills', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, skillCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const skill = await Skill.create(parsed.data);
    return NextResponse.json(skill, { status: 201 });
  } catch (error) {
    return apiError('Failed to create skill', 500, '/api/skills', error);
  }
}
