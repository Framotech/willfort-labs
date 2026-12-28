import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '@/lib/logger';

describe('structured logger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('emits structured JSON with service, level, message, and context', () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    logger.info('Health check passed', { route: '/api/health' });

    expect(infoSpy).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(String(infoSpy.mock.calls[0][0])) as Record<string, unknown>;
    expect(payload.level).toBe('info');
    expect(payload.service).toBe('willfort-labs');
    expect(payload.message).toBe('Health check passed');
    expect(payload.context).toEqual({ route: '/api/health' });
  });

  it('serializes Error objects safely on error logs', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const err = new Error('Connection timed out');
    logger.error('Database error', err, { route: '/api/projects' });

    expect(errorSpy).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(String(errorSpy.mock.calls[0][0])) as {
      level: string;
      error: { name: string; message: string };
    };
    expect(payload.level).toBe('error');
    expect(payload.error).toEqual({ name: 'Error', message: 'Connection timed out' });
  });
});
