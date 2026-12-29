import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  authMock,
  connectDBMock,
  workItemFindMock,
  workItemFindByIdMock,
  workItemCreateMock,
  workItemUpdateMock,
  workItemDeleteMock,
} = vi.hoisted(() => ({
  authMock: vi.fn(),
  connectDBMock: vi.fn().mockResolvedValue(undefined),
  workItemFindMock: vi.fn(),
  workItemFindByIdMock: vi.fn(),
  workItemCreateMock: vi.fn(),
  workItemUpdateMock: vi.fn(),
  workItemDeleteMock: vi.fn(),
}));

vi.mock('@clerk/nextjs/server', () => ({ auth: authMock }));
vi.mock('@/lib/db', () => ({ default: connectDBMock }));
vi.mock('@/models/WorkItem', () => ({
  default: {
    find: workItemFindMock,
    findById: workItemFindByIdMock,
    create: workItemCreateMock,
    findByIdAndUpdate: workItemUpdateMock,
    findByIdAndDelete: workItemDeleteMock,
  },
}));

import { DELETE as deleteWorkItem, PATCH as patchWorkItem } from '@/app/api/work-items/[id]/route';
import { GET as listWorkItems, POST as createWorkItem } from '@/app/api/work-items/route';

const VALID_PROJECT_ID = '507f1f77bcf86cd799439011';
const VALID_ITEM_ID = '507f1f77bcf86cd799439022';

describe('/api/work-items RBAC and validation contracts', () => {
  beforeEach(() => {
    process.env.ADMIN_USER_ID = 'user_founder_1';
    authMock.mockReset();
    workItemFindMock.mockReset();
    workItemFindByIdMock.mockReset();
    workItemCreateMock.mockReset();
    workItemUpdateMock.mockReset();
    workItemDeleteMock.mockReset();
  });

  it('rejects unauthenticated requests with 401', async () => {
    authMock.mockResolvedValue({ userId: null, sessionClaims: null });

    const res = await listWorkItems(new NextRequest('https://willfortlabs.com/api/work-items'));
    expect(res.status).toBe(401);
  });

  it('blocks student and instructor roles with 403', async () => {
    authMock.mockResolvedValue({
      userId: 'user_student_1',
      sessionClaims: { publicMetadata: { role: 'student' } },
    });
    const studentRes = await listWorkItems(
      new NextRequest('https://willfortlabs.com/api/work-items'),
    );
    expect(studentRes.status).toBe(403);

    authMock.mockResolvedValue({
      userId: 'user_instructor_1',
      sessionClaims: { publicMetadata: { role: 'instructor' } },
    });
    const instructorRes = await createWorkItem(
      new NextRequest('https://willfortlabs.com/api/work-items', {
        method: 'POST',
        body: JSON.stringify({ projectId: VALID_PROJECT_ID, title: 'Design architecture' }),
      }),
    );
    expect(instructorRes.status).toBe(403);
  });

  it('allows team_member to list work items filtered by projectId and rejects invalid projectId', async () => {
    authMock.mockResolvedValue({
      userId: 'user_team_1',
      sessionClaims: { publicMetadata: { role: 'team_member' } },
    });

    const badRes = await listWorkItems(
      new NextRequest('https://willfortlabs.com/api/work-items?projectId=not-a-valid-id'),
    );
    expect(badRes.status).toBe(400);

    workItemFindMock.mockReturnValue({
      sort: vi.fn().mockReturnValue({
        skip: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([{ _id: VALID_ITEM_ID, title: 'Ship v1' }]),
          }),
        }),
      }),
    });

    const okRes = await listWorkItems(
      new NextRequest(
        `https://willfortlabs.com/api/work-items?projectId=${VALID_PROJECT_ID}&status=in_progress`,
      ),
    );
    expect(okRes.status).toBe(200);
    expect(workItemFindMock).toHaveBeenCalledWith({
      projectId: VALID_PROJECT_ID,
      status: 'in_progress',
    });
  });

  it('creates, updates, and deletes work items with strict validation for operations staff', async () => {
    authMock.mockResolvedValue({ userId: 'user_founder_1', sessionClaims: {} });

    const injectionRes = await createWorkItem(
      new NextRequest('https://willfortlabs.com/api/work-items', {
        method: 'POST',
        body: JSON.stringify({
          projectId: VALID_PROJECT_ID,
          title: 'Milestone 1',
          $where: '1==1',
        }),
      }),
    );
    expect(injectionRes.status).toBe(400);

    workItemCreateMock.mockResolvedValue({
      _id: VALID_ITEM_ID,
      projectId: VALID_PROJECT_ID,
      title: 'Milestone 1',
      type: 'milestone',
      status: 'backlog',
      priority: 'high',
    });

    const createdRes = await createWorkItem(
      new NextRequest('https://willfortlabs.com/api/work-items', {
        method: 'POST',
        body: JSON.stringify({
          projectId: VALID_PROJECT_ID,
          title: 'Milestone 1',
          type: 'milestone',
          priority: 'high',
        }),
      }),
    );
    expect(createdRes.status).toBe(201);

    const invalidIdRes = await patchWorkItem(
      new NextRequest('https://willfortlabs.com/api/work-items/bad-id', {
        method: 'PATCH',
        body: JSON.stringify({ status: 'done' }),
      }),
      { params: Promise.resolve({ id: 'bad-id' }) },
    );
    expect(invalidIdRes.status).toBe(400);

    workItemUpdateMock.mockReturnValue({
      lean: vi.fn().mockResolvedValue({ _id: VALID_ITEM_ID, status: 'done' }),
    });
    const patchedRes = await patchWorkItem(
      new NextRequest(`https://willfortlabs.com/api/work-items/${VALID_ITEM_ID}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'done' }),
      }),
      { params: Promise.resolve({ id: VALID_ITEM_ID }) },
    );
    expect(patchedRes.status).toBe(200);

    workItemDeleteMock.mockReturnValue({ lean: vi.fn().mockResolvedValue(null) });
    const missingDeleteRes = await deleteWorkItem(
      new NextRequest(`https://willfortlabs.com/api/work-items/${VALID_ITEM_ID}`, {
        method: 'DELETE',
      }),
      { params: Promise.resolve({ id: VALID_ITEM_ID }) },
    );
    expect(missingDeleteRes.status).toBe(404);
  });
});
