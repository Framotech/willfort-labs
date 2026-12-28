import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { isStaffUser } from '@/lib/rbac';
import { testimonialCreateSchema } from '@/lib/schemas';
import Testimonial from '@/models/Testimonial';

const TESTIMONIAL_LIMIT_PER_WINDOW = 3;
const TESTIMONIAL_WINDOW_MS = 15 * 60 * 1000;

export async function GET() {
  try {
    await connectDB();
    const filter = (await isStaffUser()) ? {} : { approved: true };
    const items = await Testimonial.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (error) {
    return apiError('Failed to fetch testimonials', 500, '/api/testimonials', error);
  }
}

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, testimonialCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();

    const rateCheck = await checkRateLimit({
      namespace: 'testimonials',
      identifier: getClientIdentifier(req),
      limit: TESTIMONIAL_LIMIT_PER_WINDOW,
      windowMs: TESTIMONIAL_WINDOW_MS,
    });

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many submissions. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateCheck.retryAfterSeconds) },
        },
      );
    }

    const { name, role, company, quote, message, rating, avatar } = parsed.data;
    const normalizedMessage = (message || quote || '').trim();

    const duplicate = await Testimonial.findOne({
      name,
      message: normalizedMessage,
      createdAt: { $gt: new Date(Date.now() - 30 * 60 * 1000) },
    })
      .select('_id')
      .lean();

    if (duplicate) {
      return NextResponse.json({ error: 'Duplicate submission detected.' }, { status: 429 });
    }

    const item = await Testimonial.create({
      name,
      role,
      company,
      message: normalizedMessage,
      rating,
      avatar: avatar || '',
      approved: false,
      featured: false,
      order: 0,
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return apiError('Failed to create testimonial', 500, '/api/testimonials', error);
  }
}
