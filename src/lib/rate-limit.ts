import { createHash } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { logger } from '@/lib/logger';
import RateLimit from '@/models/RateLimit';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function getClientIdentifier(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  const firstForwarded = forwarded?.split(',')[0]?.trim();
  const realIp = req.headers.get('x-real-ip')?.trim();
  const rawIp = firstForwarded || realIp || 'unknown';
  return createHash('sha256').update(rawIp).digest('hex').slice(0, 32);
}

/**
 * MongoDB TTL-backed fixed-window rate limiter designed for serverless environments.
 */
export async function checkRateLimit(options: {
  namespace: string;
  identifier: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const { namespace, identifier, limit, windowMs } = options;
  const bucket = Math.floor(Date.now() / windowMs);
  const windowEndMs = (bucket + 1) * windowMs;
  const key = `${namespace}:${identifier}:${bucket}`;
  const retryAfterSeconds = Math.max(1, Math.ceil((windowEndMs - Date.now()) / 1000));

  try {
    const record = await RateLimit.findOneAndUpdate(
      { key },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date(windowEndMs) },
      },
      { upsert: true, new: true },
    ).lean<{ count: number } | null>();

    const count = record?.count ?? 1;
    const allowed = count <= limit;
    return {
      allowed,
      remaining: Math.max(0, limit - count),
      retryAfterSeconds,
    };
  } catch (error) {
    logger.warn('Rate limit check failed; allowing request', { action: namespace }, error);
    return {
      allowed: true,
      remaining: limit,
      retryAfterSeconds: 0,
    };
  }
}
