import { describe, expect, it } from 'vitest';
import {
  getPublicAppUrl,
  isCloudinaryConfigured,
  parseServerEnv,
  validateServerEnv,
} from '@/lib/env';

describe('env validation helpers', () => {
  it('trims values and normalizes blank strings to undefined', () => {
    const parsed = parseServerEnv({
      NODE_ENV: 'test',
      ADMIN_USER_ID: '  user_123  ',
      MONGODB_URI: '   ',
      NEXT_PUBLIC_APP_URL: 'https://willfortlabs.com',
    });

    expect(parsed.ADMIN_USER_ID).toBe('user_123');
    expect(parsed.MONGODB_URI).toBeUndefined();
    expect(parsed.NEXT_PUBLIC_APP_URL).toBe('https://willfortlabs.com');
  });

  it('rejects malformed NEXT_PUBLIC_APP_URL values', () => {
    expect(() =>
      parseServerEnv({
        NODE_ENV: 'test',
        NEXT_PUBLIC_APP_URL: 'willfortlabs.com',
      }),
    ).toThrow('Invalid environment configuration');
  });

  it('reports missing required production keys cleanly', () => {
    const incomplete = validateServerEnv({ NODE_ENV: 'production' });
    expect(incomplete.valid).toBe(false);
    expect(incomplete.missingRequired).toEqual([
      'MONGODB_URI',
      'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
      'CLERK_SECRET_KEY',
      'ADMIN_USER_ID',
    ]);

    const complete = validateServerEnv({
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb+srv://cluster.example.net/willfort',
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_live_123',
      CLERK_SECRET_KEY: 'sk_live_123',
      ADMIN_USER_ID: 'user_founder_1',
    });
    expect(complete.valid).toBe(true);
    expect(complete.missingRequired).toEqual([]);
  });

  it('normalizes public app URL and checks Cloudinary configuration', () => {
    expect(getPublicAppUrl({ NEXT_PUBLIC_APP_URL: 'https://staging.willfortlabs.com///' })).toBe(
      'https://staging.willfortlabs.com',
    );
    expect(getPublicAppUrl({})).toBe('https://willfortlabs.com');

    expect(isCloudinaryConfigured({ NODE_ENV: 'test' })).toBe(false);
    expect(
      isCloudinaryConfigured({
        NODE_ENV: 'test',
        CLOUDINARY_CLOUD_NAME: 'demo',
        CLOUDINARY_UPLOAD_PRESET: 'preset',
      }),
    ).toBe(true);
    expect(
      isCloudinaryConfigured({
        NODE_ENV: 'test',
        CLOUDINARY_CLOUD_NAME: 'demo',
        CLOUDINARY_API_KEY: 'key',
      }),
    ).toBe(false);
    expect(
      isCloudinaryConfigured({
        NODE_ENV: 'test',
        CLOUDINARY_CLOUD_NAME: 'demo',
        CLOUDINARY_API_KEY: 'key',
        CLOUDINARY_API_SECRET: 'secret',
      }),
    ).toBe(true);
  });
});
