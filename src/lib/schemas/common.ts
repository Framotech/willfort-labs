import { z } from 'zod';

/**
 * Validates that a URL uses an allowed http(s) scheme.
 * Prevents javascript:, data:, vbscript:, and file: injection.
 */
export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates either an http(s) URL or an internal relative asset path (e.g. /media/...).
 * Rejects protocol-relative URLs (//evil.com) and unsafe schemes.
 */
export function isSafeMediaOrHttpUrl(raw: string): boolean {
  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return true;
  }
  return isSafeHttpUrl(raw);
}

export function sanitizeExternalHref(raw?: string | null): string | null {
  const value = raw?.trim();
  if (!value) return null;
  return isSafeHttpUrl(value) ? value : null;
}

export const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((val) => val === '' || isSafeHttpUrl(val), {
    message: 'URL must start with http:// or https://',
  })
  .optional();

export const optionalMediaUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((val) => val === '' || isSafeMediaOrHttpUrl(val), {
    message: 'Must be an http(s) URL or relative asset path',
  })
  .optional();

export const requiredMediaUrlSchema = z
  .string()
  .trim()
  .min(1, 'Media URL is required')
  .max(2048)
  .refine((val) => isSafeMediaOrHttpUrl(val), {
    message: 'Must be an http(s) URL or relative asset path',
  });

export const stringListSchema = z.array(z.string().trim().min(1).max(200)).max(100);

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
