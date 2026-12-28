import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { isStaffUser, OPERATIONS_ROLES } from '@/lib/rbac';
import { eventCreateSchema } from '@/lib/schemas';
import Event from '@/models/Event';

export async function GET() {
  try {
    await connectDB();
    const filter = (await isStaffUser()) ? {} : { published: true };
    const events = await Event.find(filter).sort({ startDate: 1 }).lean();
    return NextResponse.json(events);
  } catch (error) {
    return apiError('Failed to fetch events', 500, '/api/events', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(OPERATIONS_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, eventCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const event = await Event.create(parsed.data);
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    return apiError('Failed to create event', 500, '/api/events', error);
  }
}
