import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { getAuthContext, type AppRole, type AuthContext } from '@/lib/rbac';

const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export type GuardResult<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

export async function requireApiRole(
  allowedRoles: readonly AppRole[],
): Promise<GuardResult<AuthContext>> {
  const ctx = await getAuthContext();

  if (!ctx) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  if (!allowedRoles.includes(ctx.role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return { ok: true, data: ctx };
}

export function validateObjectId(id: string): NextResponse | null {
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid resource ID' }, { status: 400 });
  }
  return null;
}

export function hasUnsafeMongoKeys(value: unknown, depth = 0): boolean {
  if (depth > 10 || value === null || value === undefined) return false;

  if (Array.isArray(value)) {
    return value.some((item) => hasUnsafeMongoKeys(item, depth + 1));
  }

  if (typeof value === 'object') {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.') || FORBIDDEN_OBJECT_KEYS.has(key)) {
        return true;
      }
      if (hasUnsafeMongoKeys(nested, depth + 1)) {
        return true;
      }
    }
  }

  return false;
}

export async function parseJsonBody<T>(
  req: Request,
  schema: z.ZodType<T>,
): Promise<GuardResult<T>> {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 }),
    };
  }

  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Request body must be a JSON object' }, { status: 400 }),
    };
  }

  if (hasUnsafeMongoKeys(rawBody)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Disallowed key in request payload' }, { status: 400 }),
    };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: 'Validation failed',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      ),
    };
  }

  return { ok: true, data: parsed.data };
}

export function apiError(
  message: string,
  status: number,
  route?: string,
  error?: unknown,
): NextResponse {
  if (status >= 500 && error !== undefined) {
    logger.error(message, error, route ? { route } : undefined);
  }
  return NextResponse.json({ error: message }, { status });
}
