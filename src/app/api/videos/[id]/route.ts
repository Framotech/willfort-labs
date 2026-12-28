import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole, validateObjectId } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { CONTENT_STAFF_ROLES } from '@/lib/rbac';
import { videoUpdateSchema } from '@/lib/schemas';
import { parseVideoSource } from '@/lib/video';
import Video from '@/models/Video';

function normalizeVideoUpdate<
  T extends { sourceUrl?: string; youtubeId?: string; thumbnailUrl?: string },
>(data: T) {
  if (data.sourceUrl === undefined && data.youtubeId === undefined) {
    return data;
  }

  const sourceUrl = String(data.sourceUrl || data.youtubeId || '').trim();
  const parsed = parseVideoSource(sourceUrl, String(data.youtubeId || ''));

  return {
    ...data,
    youtubeId: parsed.type === 'youtube' ? parsed.providerId : String(data.youtubeId || ''),
    sourceType: parsed.type === 'unknown' ? 'external' : parsed.type,
    sourceUrl: parsed.originalUrl,
    thumbnailUrl: String(data.thumbnailUrl || parsed.thumbnailUrl || ''),
  };
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  const parsed = await parseJsonBody(req, videoUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const video = await Video.findByIdAndUpdate(id, normalizeVideoUpdate(parsed.data), {
      new: true,
      runValidators: true,
    }).lean();
    if (!video) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(video);
  } catch (error) {
    return apiError('Failed to update video', 500, '/api/videos/[id]', error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const { id } = await params;
  const invalidId = validateObjectId(id);
  if (invalidId) return invalidId;

  try {
    await connectDB();
    const deleted = await Video.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) {
    return apiError('Failed to delete video', 500, '/api/videos/[id]', error);
  }
}
