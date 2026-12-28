import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
}));

vi.mock('@clerk/nextjs/server', () => ({
  auth: authMock,
}));

import { isAdmin, requireAdmin } from '@/lib/auth';

describe('auth admin guards', () => {
  const originalAdminId = process.env.ADMIN_USER_ID;

  beforeEach(() => {
    process.env.ADMIN_USER_ID = 'user_founder_123';
    authMock.mockReset();
  });

  afterEach(() => {
    if (originalAdminId === undefined) {
      delete process.env.ADMIN_USER_ID;
    } else {
      process.env.ADMIN_USER_ID = originalAdminId;
    }
  });

  it('denies access when ADMIN_USER_ID is unset or empty', async () => {
    delete process.env.ADMIN_USER_ID;
    authMock.mockResolvedValue({ userId: 'user_founder_123' });

    await expect(isAdmin()).resolves.toBe(false);
    await expect(requireAdmin()).rejects.toThrow('Unauthorized');
  });

  it('denies access for unauthenticated callers and non-admin signed-in users', async () => {
    authMock.mockResolvedValue({ userId: null });
    await expect(isAdmin()).resolves.toBe(false);
    await expect(requireAdmin()).rejects.toThrow('Unauthorized');

    authMock.mockResolvedValue({ userId: 'user_student_999' });
    await expect(isAdmin()).resolves.toBe(false);
    await expect(requireAdmin()).rejects.toThrow('Unauthorized');
  });

  it('grants access when authenticated userId matches trimmed ADMIN_USER_ID', async () => {
    process.env.ADMIN_USER_ID = '  user_founder_123  ';
    authMock.mockResolvedValue({ userId: 'user_founder_123' });

    await expect(isAdmin()).resolves.toBe(true);
    await expect(requireAdmin()).resolves.toBe('user_founder_123');
  });
});
