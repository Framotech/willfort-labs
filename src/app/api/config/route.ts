import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody, requireApiRole } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { FOUNDER_ONLY_ROLES } from '@/lib/rbac';
import { siteConfigUpdateSchema } from '@/lib/schemas';
import { normalizeLinkedinUrl } from '@/lib/social';
import SiteConfig from '@/models/SiteConfig';

const DEFAULT_PUBLIC_CONFIG = {
  name: 'Willfort Labs',
  title: 'Applied Research & Systems Engineering',
  bio: '',
  email: '',
  location: 'Accra, Ghana',
  availability: 'open',
  avatar: '',
  resume: '',
  github: '',
  twitter: '',
  linkedin: 'https://www.linkedin.com/in/francisamoako',
  youtube: '',
  website: '',
  theme: 'light',
  seoTitle: '',
  seoDesc: '',
  ogImage: '',
  showBlog: true,
  showVideos: true,
  showCourses: true,
  showHireMe: true,
};

export async function GET() {
  try {
    await connectDB();
    const config = await SiteConfig.findOne().lean<Record<string, unknown> | null>();
    const payload = config ? { ...DEFAULT_PUBLIC_CONFIG, ...config } : { ...DEFAULT_PUBLIC_CONFIG };
    payload.linkedin = normalizeLinkedinUrl(
      typeof payload.linkedin === 'string' ? payload.linkedin : undefined,
    );
    return NextResponse.json(payload);
  } catch (error) {
    return apiError('Failed to fetch config', 500, '/api/config', error);
  }
}

export async function PATCH(req: NextRequest) {
  const authCheck = await requireApiRole(FOUNDER_ONLY_ROLES);
  if (!authCheck.ok) return authCheck.response;

  const parsed = await parseJsonBody(req, siteConfigUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();
    const updatePayload = { ...parsed.data };
    if (typeof updatePayload.linkedin === 'string') {
      updatePayload.linkedin = normalizeLinkedinUrl(updatePayload.linkedin);
    }

    const existing = await SiteConfig.findOne().select('_id').lean<{ _id: unknown } | null>();
    const config = existing
      ? await SiteConfig.findByIdAndUpdate(existing._id, updatePayload, {
          new: true,
          runValidators: true,
        }).lean()
      : (await SiteConfig.create(updatePayload)).toObject();

    return NextResponse.json(config);
  } catch (error) {
    return apiError('Failed to update config', 500, '/api/config', error);
  }
}
