import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
}));

vi.mock('@clerk/nextjs/server', () => ({
  auth: authMock,
}));

import {
  CONTENT_STAFF_ROLES,
  FOUNDER_ONLY_ROLES,
  OPERATIONS_ROLES,
  getAuthContext,
  hasRole,
  isFounderAdmin,
  isStaffUser,
  requireRole,
} from '@/lib/rbac';

describe('Clerk RBAC resolution', () => {
  const originalAdminId = process.env.ADMIN_USER_ID;

  beforeEach(() => {
    process.env.ADMIN_USER_ID = 'user_founder_1';
    authMock.mockReset();
  });

  afterEach(() => {
    if (originalAdminId === undefined) {
      delete process.env.ADMIN_USER_ID;
    } else {
      process.env.ADMIN_USER_ID = originalAdminId;
    }
  });

  it('returns null and rejects when unauthenticated', async () => {
    authMock.mockResolvedValue({ userId: null, sessionClaims: null });

    await expect(getAuthContext()).resolves.toBeNull();
    await expect(isStaffUser()).resolves.toBe(false);
    await expect(requireRole(CONTENT_STAFF_ROLES)).rejects.toThrow('Unauthorized');
  });

  it('resolves founder_admin via ADMIN_USER_ID fallback even without metadata claims', async () => {
    authMock.mockResolvedValue({ userId: 'user_founder_1', sessionClaims: {} });

    await expect(getAuthContext()).resolves.toEqual({
      userId: 'user_founder_1',
      role: 'founder_admin',
    });
    await expect(isFounderAdmin()).resolves.toBe(true);
    await expect(isStaffUser()).resolves.toBe(true);
  });

  it('defaults unknown or missing roles to least-privilege student role', async () => {
    authMock.mockResolvedValue({
      userId: 'user_learner_42',
      sessionClaims: { publicMetadata: { role: 'super_root_fake' } },
    });

    await expect(getAuthContext()).resolves.toEqual({
      userId: 'user_learner_42',
      role: 'student',
    });
    await expect(hasRole(CONTENT_STAFF_ROLES)).resolves.toBe(false);
    await expect(requireRole(OPERATIONS_ROLES)).rejects.toThrow('Forbidden');
  });

  it('enforces separation across instructor, team_member, and founder_admin roles', async () => {
    authMock.mockResolvedValue({
      userId: 'user_instructor_7',
      sessionClaims: { publicMetadata: { role: 'instructor' } },
    });
    await expect(hasRole(CONTENT_STAFF_ROLES)).resolves.toBe(true);
    await expect(hasRole(OPERATIONS_ROLES)).resolves.toBe(false);
    await expect(hasRole(FOUNDER_ONLY_ROLES)).resolves.toBe(false);

    authMock.mockResolvedValue({
      userId: 'user_team_9',
      sessionClaims: { metadata: { role: 'team_member' } },
    });
    await expect(hasRole(CONTENT_STAFF_ROLES)).resolves.toBe(true);
    await expect(hasRole(OPERATIONS_ROLES)).resolves.toBe(true);
    await expect(hasRole(FOUNDER_ONLY_ROLES)).resolves.toBe(false);
  });
});
