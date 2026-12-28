import { NextRequest, NextResponse } from 'next/server';
import { apiError, requireApiRole } from '@/lib/api-guard';
import { MediaValidationError, storeCloudMedia } from '@/lib/media/storage';
import { CONTENT_STAFF_ROLES } from '@/lib/rbac';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const authCheck = await requireApiRole(CONTENT_STAFF_ROLES);
  if (!authCheck.ok) return authCheck.response;

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const namespace = String(formData.get('namespace') || 'general');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const media = await storeCloudMedia(file, namespace);
    return NextResponse.json(media, { status: 201 });
  } catch (error) {
    if (error instanceof MediaValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return apiError('Media upload failed', 500, '/api/media/upload', error);
  }
}
