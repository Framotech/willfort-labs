import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { WORK_ITEM_STATUSES, WORK_ITEM_TYPES } from '@/lib/domain-constants';
import { parsePaginationParams } from '@/lib/pagination';
import { OPERATIONS_ROLES } from '@/lib/rbac';
import { workItemCreateSchema } from '@/lib/schemas';
import WorkItem from '@/models/WorkItem';

export async function GET(req: NextRequest) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId')?.trim();
  const status = searchParams.get('status')?.trim();
  const type = searchParams.get('type')?.trim();

  const filter: Record<string, unknown> = {};
  if (projectId) {
    const invalidId = validateObjectId(projectId);
    if (invalidId) return invalidId;
    filter.projectId = projectId;
  }

  if (status && (WORK_ITEM_STATUSES as readonly string[]).includes(status)) {
    filter.status = status;
  }

  if (type && (WORK_ITEM_TYPES as readonly string[]).includes(type)) {
    filter.type = type;
  }

  try {
    await connectDB();
    const { limit, skip } = parsePaginationParams(searchParams, 100);
    const items = await WorkItem.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    return NextResponse.json(items);
  } catch (error) {
    return apiError('Failed to fetch work items', 500, '/api/work-items', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, workItemCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const item = await WorkItem.create(parsed.data);
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return apiError('Failed to create work item', 500, '/api/work-items', error);
  }
}
