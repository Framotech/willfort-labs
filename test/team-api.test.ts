import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { authMock, connectDBMock, teamFindMock, teamCreateMock, teamUpdateMock } = vi.hoisted(
  () => ({
    authMock: vi.fn(),
    connectDBMock: vi.fn().mockResolvedValue(undefined),
    teamFindMock: vi.fn(),
    teamCreateMock: vi.fn(),
    teamUpdateMock: vi.fn(),
  }),
);

vi.mock('@clerk/nextjs/server', () => ({ auth: authMock }));
vi.mock('@/lib/db', () => ({ default: connectDBMock }));
vi.mock('@/models/TeamMember', () => ({
  default: {
    find: teamFindMock,
    create: teamCreateMock,
    findByIdAndUpdate: teamUpdateMock,
    findByIdAndDelete: vi.fn(),
  },
}));

import { PUT as updateTeamMember } from '@/app/api/team/[id]/route';
import { GET as getTeam, POST as createTeamMember } from '@/app/api/team/route';

describe('/api/team authorization & public visibility', () => {
  beforeEach(() => {
    process.env.ADMIN_USER_ID = 'user_founder_1';
    authMock.mockReset();
    teamFindMock.mockReset();
    teamCreateMock.mockReset();
    teamUpdateMock.mockReset();
  });

  it('filters public GET /api/team to showOnAbout: true only', async () => {
    authMock.mockResolvedValue({ userId: null, sessionClaims: null });
    teamFindMock.mockReturnValue({
      sort: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([{ name: 'Francis Amoako', showOnAbout: true }]),
      }),
    });

    const res = await getTeam();
    expect(res.status).toBe(200);
    expect(teamFindMock).toHaveBeenCalledWith({ showOnAbout: true });
  });

  it('blocks non-founder users from creating or updating team members', async () => {
    authMock.mockResolvedValue({
      userId: 'user_team_member',
      sessionClaims: { publicMetadata: { role: 'team_member' } },
    });

    const createRes = await createTeamMember(
      new NextRequest('https://willfortlabs.com/api/team', {
        method: 'POST',
        body: JSON.stringify({ name: 'Ada', title: 'Engineer' }),
      }),
    );
    expect(createRes.status).toBe(403);

    const updateRes = await updateTeamMember(
      new NextRequest('https://willfortlabs.com/api/team/507f1f77bcf86cd799439011', {
        method: 'PUT',
        body: JSON.stringify({ title: 'Lead' }),
      }),
      { params: Promise.resolve({ id: '507f1f77bcf86cd799439011' }) },
    );
    expect(updateRes.status).toBe(403);
  });

  it('returns 400 for invalid ObjectIds on PUT /api/team/[id]', async () => {
    authMock.mockResolvedValue({ userId: 'user_founder_1', sessionClaims: {} });

    const res = await updateTeamMember(
      new NextRequest('https://willfortlabs.com/api/team/not-an-id', {
        method: 'PUT',
        body: JSON.stringify({ title: 'Lead' }),
      }),
      { params: Promise.resolve({ id: 'not-an-id' }) },
    );
    expect(res.status).toBe(400);
  });
});
