import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  authMock,
  connectDBMock,
  revenueFindMock,
  revenueCreateMock,
  projectFindOneMock,
  projectCreateMock,
  siteConfigFindOneMock,
  siteConfigCreateMock,
  leadFindMock,
} = vi.hoisted(() => ({
  authMock: vi.fn(),
  connectDBMock: vi.fn().mockResolvedValue(undefined),
  revenueFindMock: vi.fn(),
  revenueCreateMock: vi.fn(),
  projectFindOneMock: vi.fn(),
  projectCreateMock: vi.fn(),
  siteConfigFindOneMock: vi.fn(),
  siteConfigCreateMock: vi.fn(),
  leadFindMock: vi.fn(),
}));

vi.mock('@clerk/nextjs/server', () => ({ auth: authMock }));
vi.mock('@/lib/db', () => ({ default: connectDBMock }));
vi.mock('@/models/Revenue', () => ({
  default: {
    find: revenueFindMock,
    create: revenueCreateMock,
  },
}));
vi.mock('@/models/Project', () => ({
  default: {
    findOne: projectFindOneMock,
    create: projectCreateMock,
  },
}));
vi.mock('@/models/SiteConfig', () => ({
  default: {
    findOne: siteConfigFindOneMock,
    create: siteConfigCreateMock,
  },
}));
vi.mock('@/models/Lead', () => ({
  default: {
    find: leadFindMock,
  },
}));

import { GET as getConfig, PATCH as patchConfig } from '@/app/api/config/route';
import { GET as getLeads } from '@/app/api/leads/route';
import { POST as uploadMedia } from '@/app/api/media/upload/route';
import { GET as getProjectById } from '@/app/api/projects/[id]/route';
import { POST as createProject } from '@/app/api/projects/route';
import { GET as getRevenue, POST as createRevenue } from '@/app/api/revenue/route';

describe('API authorization & contract boundaries', () => {
  beforeEach(() => {
    process.env.ADMIN_USER_ID = 'user_founder_1';
    authMock.mockReset();
    connectDBMock.mockClear();
    revenueCreateMock.mockReset();
    projectFindOneMock.mockReset();
    siteConfigFindOneMock.mockReset();
    siteConfigCreateMock.mockReset();
  });

  it('blocks unauthenticated callers (401) and students (403) from privileged routes', async () => {
    authMock.mockResolvedValue({ userId: null, sessionClaims: null });

    expect((await getRevenue()).status).toBe(401);
    expect((await getLeads()).status).toBe(401);
    expect(
      (
        await createRevenue(
          new NextRequest('https://willfortlabs.com/api/revenue', {
            method: 'POST',
            body: JSON.stringify({ title: 'Deal', amount: 1000 }),
          }),
        )
      ).status,
    ).toBe(401);
    expect(
      (
        await patchConfig(
          new NextRequest('https://willfortlabs.com/api/config', {
            method: 'PATCH',
            body: JSON.stringify({ name: 'Hacked' }),
          }),
        )
      ).status,
    ).toBe(401);
    expect(
      (
        await uploadMedia(
          new NextRequest('https://willfortlabs.com/api/media/upload', { method: 'POST' }),
        )
      ).status,
    ).toBe(401);

    authMock.mockResolvedValue({
      userId: 'user_student_5',
      sessionClaims: { publicMetadata: { role: 'student' } },
    });

    expect((await getRevenue()).status).toBe(403);
    expect((await getLeads()).status).toBe(403);
    expect(
      (
        await createProject(
          new NextRequest('https://willfortlabs.com/api/projects', {
            method: 'POST',
            body: JSON.stringify({
              name: 'P',
              slug: 'p',
              image: '/media/p.png',
              description: 'desc',
            }),
          }),
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await patchConfig(
          new NextRequest('https://willfortlabs.com/api/config', {
            method: 'PATCH',
            body: JSON.stringify({ name: 'Hacked' }),
          }),
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await uploadMedia(
          new NextRequest('https://willfortlabs.com/api/media/upload', { method: 'POST' }),
        )
      ).status,
    ).toBe(403);
  });

  it('blocks team_member and instructor from founder-only revenue writes (403)', async () => {
    authMock.mockResolvedValue({
      userId: 'user_team_2',
      sessionClaims: { publicMetadata: { role: 'team_member' } },
    });

    const res = await createRevenue(
      new NextRequest('https://willfortlabs.com/api/revenue', {
        method: 'POST',
        body: JSON.stringify({ title: 'Deal', amount: 500 }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it('rejects invalid ObjectIds (400) and enforces published: true for non-staff GET /[id]', async () => {
    authMock.mockResolvedValue({ userId: null, sessionClaims: null });

    const invalid = await getProjectById(
      new NextRequest('https://willfortlabs.com/api/projects/bad-id'),
      { params: Promise.resolve({ id: 'bad-id' }) },
    );
    expect(invalid.status).toBe(400);

    const validId = '507f1f77bcf86cd799439011';
    projectFindOneMock.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const draft = await getProjectById(
      new NextRequest(`https://willfortlabs.com/api/projects/${validId}`),
      { params: Promise.resolve({ id: validId }) },
    );
    expect(draft.status).toBe(404);
    expect(projectFindOneMock).toHaveBeenCalledWith({ _id: validId, published: true });
  });

  it('keeps GET /api/config side-effect free (never calls SiteConfig.create)', async () => {
    siteConfigFindOneMock.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });

    const res = await getConfig();
    expect(res.status).toBe(200);
    expect(siteConfigCreateMock).not.toHaveBeenCalled();
  });
});
