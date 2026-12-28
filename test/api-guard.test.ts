import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
}));

vi.mock('@clerk/nextjs/server', () => ({
  auth: authMock,
}));

import {
  hasUnsafeMongoKeys,
  parseJsonBody,
  requireApiRole,
  validateObjectId,
} from '@/lib/api-guard';
import { FOUNDER_ONLY_ROLES } from '@/lib/rbac';

describe('api-guard utilities', () => {
  it('returns 401 when unauthenticated and 403 when role is insufficient', async () => {
    authMock.mockResolvedValueOnce({ userId: null, sessionClaims: null });
    const unauth = await requireApiRole(FOUNDER_ONLY_ROLES);
    expect(unauth.ok).toBe(false);
    if (!unauth.ok) expect(unauth.response.status).toBe(401);

    authMock.mockResolvedValueOnce({
      userId: 'student_1',
      sessionClaims: { publicMetadata: { role: 'student' } },
    });
    const forbidden = await requireApiRole(FOUNDER_ONLY_ROLES);
    expect(forbidden.ok).toBe(false);
    if (!forbidden.ok) expect(forbidden.response.status).toBe(403);
  });

  it('validates MongoDB ObjectIds cleanly', () => {
    expect(validateObjectId('507f1f77bcf86cd799439011')).toBeNull();
    const invalid = validateObjectId('not-a-valid-object-id');
    expect(invalid).not.toBeNull();
    expect(invalid?.status).toBe(400);
  });

  it('detects MongoDB $ operators and dotted/prototype keys recursively', () => {
    expect(hasUnsafeMongoKeys({ name: 'Willfort', nested: { $gt: '' } })).toBe(true);
    expect(hasUnsafeMongoKeys({ 'user.role': 'founder_admin' })).toBe(true);
    expect(hasUnsafeMongoKeys({ safe: ['a', { ok: true }] })).toBe(false);
  });

  it('parses JSON safely, rejects operator injection, and strips unknown fields', async () => {
    const schema = z.object({ title: z.string().min(1) });

    const badJson = new Request('https://willfortlabs.com/api/test', {
      method: 'POST',
      body: '{invalid-json',
    });
    const res1 = await parseJsonBody(badJson, schema);
    expect(res1.ok).toBe(false);
    if (!res1.ok) expect(res1.response.status).toBe(400);

    const injected = new Request('https://willfortlabs.com/api/test', {
      method: 'POST',
      body: JSON.stringify({ title: 'Hello', $set: { published: true } }),
    });
    const res2 = await parseJsonBody(injected, schema);
    expect(res2.ok).toBe(false);
    if (!res2.ok) expect(res2.response.status).toBe(400);

    const extraFields = new Request('https://willfortlabs.com/api/test', {
      method: 'POST',
      body: JSON.stringify({ title: 'Clean', approved: true, role: 'founder_admin' }),
    });
    const res3 = await parseJsonBody(extraFields, schema);
    expect(res3.ok).toBe(true);
    if (res3.ok) expect(res3.data).toEqual({ title: 'Clean' });
  });
});
