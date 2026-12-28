import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { CONTENT_STAFF_ROLES, isStaffUser } from '@/lib/rbac';
import { videoCreateSchema } from '@/lib/schemas';
import { parseVideoSource } from '@/lib/video';
import Video from '@/models/Video';

function normalizeVideoPayload<
  T extends { sourceUrl?: string; youtubeId?: string; thumbnailUrl?: string },
>(data: T) {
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

export async function GET() {
  try {
    await connectDB();
    const filter = (await isStaffUser()) ? {} : { published: true };
    const videos = await Video.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(videos);
  } catch (error) {
    return apiError('Failed to fetch videos', 500, '/api/videos', error);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, videoCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const video = await Video.create(normalizeVideoPayload(parsed.data));
    return NextResponse.json(video, { status: 201 });
  } catch (error) {
    return apiError('Failed to create video', 500, '/api/videos', error);
  }
}
