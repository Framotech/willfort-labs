import { z } from 'zod';

const optionalTrimmedString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

const optionalHttpUrl = optionalTrimmedString.refine(
  (value) => !value || /^https?:\/\/.+/i.test(value),
  { message: 'Must be a valid http:// or https:// URL' },
);

export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGODB_URI: optionalTrimmedString,
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: optionalTrimmedString,
  CLERK_SECRET_KEY: optionalTrimmedString,
  ADMIN_USER_ID: optionalTrimmedString,
  NEXT_PUBLIC_APP_URL: optionalHttpUrl,
  CLOUDINARY_CLOUD_NAME: optionalTrimmedString,
  CLOUDINARY_API_KEY: optionalTrimmedString,
  CLOUDINARY_API_SECRET: optionalTrimmedString,
  CLOUDINARY_UPLOAD_PRESET: optionalTrimmedString,
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export interface EnvValidationResult {
  valid: boolean;
  env?: ServerEnv;
  errors: Record<string, string[]>;
  missingRequired: string[];
}

const DEFAULT_APP_URL = 'https://willfortlabs.com';

const PRODUCTION_REQUIRED_KEYS = [
  'MONGODB_URI',
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
  'CLERK_SECRET_KEY',
  'ADMIN_USER_ID',
] as const;

export function parseServerEnv(
  rawEnv: Record<string, string | undefined> = process.env,
): ServerEnv {
  const parsed = serverEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const summary = Object.entries(parsed.error.flatten().fieldErrors)
      .map(([key, messages]) => `${key}: ${(messages ?? []).join(', ')}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${summary}`);
  }
  return parsed.data;
}

export function validateServerEnv(
  rawEnv: Record<string, string | undefined> = process.env,
): EnvValidationResult {
  const parsed = serverEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      missingRequired: [],
    };
  }

  const missingRequired = PRODUCTION_REQUIRED_KEYS.filter((key) => !parsed.data[key]);

  return {
    valid: missingRequired.length === 0,
    env: parsed.data,
    errors: {},
    missingRequired: [...missingRequired],
  };
}

export function getPublicAppUrl(rawEnv: Record<string, string | undefined> = process.env): string {
  const candidate = rawEnv.NEXT_PUBLIC_APP_URL?.trim();
  if (candidate && /^https?:\/\/.+/i.test(candidate)) {
    return candidate.replace(/\/+$/, '');
  }
  return DEFAULT_APP_URL;
}

export function isCloudinaryConfigured(
  rawEnv: Record<string, string | undefined> = process.env,
): boolean {
  const env = parseServerEnv(rawEnv);
  if (!env.CLOUDINARY_CLOUD_NAME) return false;
  return Boolean(
    env.CLOUDINARY_UPLOAD_PRESET || (env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET),
  );
}
