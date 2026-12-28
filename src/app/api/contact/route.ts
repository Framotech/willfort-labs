import { NextRequest, NextResponse } from 'next/server';
import { apiError, parseJsonBody } from '@/lib/api-guard';
import connectDB from '@/lib/db';
import { logger } from '@/lib/logger';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { contactCreateSchema } from '@/lib/schemas';
import Lead from '@/models/Lead';

const CONTACT_LIMIT_PER_WINDOW = 5;
const CONTACT_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  const parsed = await parseJsonBody(req, contactCreateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    await connectDB();

    const rateCheck = await checkRateLimit({
      namespace: 'contact',
      identifier: getClientIdentifier(req),
      limit: CONTACT_LIMIT_PER_WINDOW,
      windowMs: CONTACT_WINDOW_MS,
    });

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again shortly.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateCheck.retryAfterSeconds) },
        },
      );
    }

    const { name, email, organization, inquiryType, subject, message } = parsed.data;

    const existingLead = await Lead.findOne({
      email,
      message,
      createdAt: { $gt: new Date(Date.now() - CONTACT_WINDOW_MS) },
    })
      .select('_id')
      .lean();

    if (existingLead) {
      return NextResponse.json(
        { success: false, error: 'Duplicate transmission detected. Please wait.' },
        { status: 429 },
      );
    }

    const lead = await Lead.create({
      name,
      email,
      organization,
      inquiryType,
      subject,
      message,
      source: 'willfort_labs_web',
      stage: 'new',
      status: 'new',
    });

    logger.info('New contact inquiry recorded', {
      route: '/api/contact',
      resourceId: String(lead._id),
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Transmission Successful',
        transmissionID: lead._id,
      },
      { status: 201 },
    );
  } catch (error) {
    return apiError(
      'Failed to transmit message. Please try again later.',
      500,
      '/api/contact',
      error,
    );
  }
}
