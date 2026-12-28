import { describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';

const { capturedHandlerRef } = vi.hoisted(() => ({
  capturedHandlerRef: {
    current: null as
      | null
      | ((auth: { protect: ReturnType<typeof vi.fn> }, req: NextRequest) => Promise<void>),
  },
}));

vi.mock('@clerk/nextjs/server', () => ({
  clerkMiddleware: (
    handler: (auth: { protect: ReturnType<typeof vi.fn> }, req: NextRequest) => Promise<void>,
  ) => {
    capturedHandlerRef.current = handler;
    return handler;
  },
  createRouteMatcher: (patterns: string[]) => {
    const regexes = patterns.map(
      (pattern) => new RegExp(`^${pattern.replace(/\(\.\*\)/g, '(?:/.*)?')}$`),
    );
    return (req: NextRequest) => {
      const pathname = new URL(req.url).pathname;
      return regexes.some((regex) => regex.test(pathname));
    };
  },
}));

import '@/proxy';

function makeRequest(path: string, method = 'GET'): NextRequest {
  return {
    method,
    url: `https://willfortlabs.com${path}`,
  } as unknown as NextRequest;
}

describe('proxy perimeter middleware', () => {
  it('allows unauthenticated public GET API reads and public POST writes', async () => {
    const protect = vi.fn().mockResolvedValue(undefined);
    const handler = capturedHandlerRef.current;
    expect(handler).toBeTypeOf('function');

    await handler!({ protect }, makeRequest('/api/projects', 'GET'));
    await handler!({ protect }, makeRequest('/api/posts/slug/deepminds', 'GET'));
    await handler!({ protect }, makeRequest('/api/contact', 'POST'));
    await handler!({ protect }, makeRequest('/api/testimonials', 'POST'));

    expect(protect).not.toHaveBeenCalled();
  });

  it('requires authentication on private API reads and privileged mutations', async () => {
    const protect = vi.fn().mockResolvedValue(undefined);
    const handler = capturedHandlerRef.current;

    await handler!({ protect }, makeRequest('/api/leads', 'GET'));
    await handler!({ protect }, makeRequest('/api/revenue', 'GET'));
    await handler!({ protect }, makeRequest('/api/projects', 'POST'));
    await handler!({ protect }, makeRequest('/api/config', 'PATCH'));
    await handler!({ protect }, makeRequest('/api/media/upload', 'POST'));

    expect(protect).toHaveBeenCalledTimes(5);
  });

  it('redirects unauthenticated /admin pages to /admin/sign-in with redirect_url', async () => {
    const protect = vi.fn().mockResolvedValue(undefined);
    const handler = capturedHandlerRef.current;

    await handler!({ protect }, makeRequest('/admin/dashboard', 'GET'));

    expect(protect).toHaveBeenCalledTimes(1);
    expect(protect).toHaveBeenCalledWith({
      unauthenticatedUrl:
        'https://willfortlabs.com/admin/sign-in?redirect_url=https%3A%2F%2Fwillfortlabs.com%2Fadmin%2Fdashboard',
    });
  });

  it('allows public /admin/sign-in without triggering redirect loop', async () => {
    const protect = vi.fn().mockResolvedValue(undefined);
    const handler = capturedHandlerRef.current;

    await handler!({ protect }, makeRequest('/admin/sign-in', 'GET'));
    await handler!({ protect }, makeRequest('/solutions', 'GET'));
    await handler!({ protect }, makeRequest('/research', 'GET'));
    await handler!({ protect }, makeRequest('/privacy', 'GET'));
    await handler!({ protect }, makeRequest('/terms', 'GET'));
    expect(protect).not.toHaveBeenCalled();
  });

  it('requires authentication on /academy/portal and protected work-item/enrollment APIs', async () => {
    const protect = vi.fn().mockResolvedValue(undefined);
    const handler = capturedHandlerRef.current;

    await handler!({ protect }, makeRequest('/academy/portal', 'GET'));
    await handler!({ protect }, makeRequest('/api/work-items', 'GET'));
    await handler!({ protect }, makeRequest('/api/enrollments', 'GET'));

    expect(protect).toHaveBeenCalledTimes(3);
  });
});
