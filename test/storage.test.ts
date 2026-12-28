import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { storeCloudMedia } from '@/lib/media/storage';

describe('storeCloudMedia', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
    process.env.CLOUDINARY_UPLOAD_PRESET = 'unsigned-preset';
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('rejects unsupported MIME types before calling Cloudinary', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const badFile = new File(['<svg/>'], 'evil.svg', { type: 'image/svg+xml' });

    await expect(storeCloudMedia(badFile, 'projects')).rejects.toThrow('Unsupported media type');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fails closed when cloud name or upload credentials are missing', async () => {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    const pngFile = new File([new Uint8Array([137, 80, 78, 71])], 'cover.png', {
      type: 'image/png',
    });

    await expect(storeCloudMedia(pngFile, 'projects')).rejects.toThrow(
      'Cloud media storage is not configured.',
    );

    process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
    delete process.env.CLOUDINARY_UPLOAD_PRESET;
    await expect(storeCloudMedia(pngFile, 'projects')).rejects.toThrow(
      'Cloud media storage is missing upload credentials.',
    );
  });

  it('sanitizes namespace and uploads using unsigned preset', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          secure_url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1/cover.png',
          public_id: 'devos-pro-platform/etcpasswd/cover',
          original_filename: 'cover',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const pngFile = new File([new Uint8Array([137, 80, 78, 71])], 'cover.png', {
      type: 'image/png',
    });
    const result = await storeCloudMedia(pngFile, '../../etc/passwd');

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://api.cloudinary.com/v1_1/demo-cloud/image/upload');
    const body = init?.body as FormData;
    expect(body.get('folder')).toBe('devos-pro-platform/etcpasswd');
    expect(body.get('upload_preset')).toBe('unsigned-preset');
    expect(result.url).toBe('https://res.cloudinary.com/demo-cloud/image/upload/v1/cover.png');
    expect(result.storageDriver).toBe('cloudinary');
  });

  it('uses signed Cloudinary parameters when preset is absent and API key/secret exist', async () => {
    delete process.env.CLOUDINARY_UPLOAD_PRESET;
    process.env.CLOUDINARY_API_KEY = 'key_123';
    process.env.CLOUDINARY_API_SECRET = 'secret_456';

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          secure_url: 'https://res.cloudinary.com/demo-cloud/video/upload/v1/demo.mp4',
          public_id: 'devos-pro-platform/studio/demo',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const mp4File = new File([new Uint8Array([0, 0, 0, 24])], 'demo.mp4', { type: 'video/mp4' });
    const result = await storeCloudMedia(mp4File, 'studio');

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://api.cloudinary.com/v1_1/demo-cloud/video/upload');
    const body = init?.body as FormData;
    expect(body.get('api_key')).toBe('key_123');
    expect(body.get('signature')).toMatch(/^[a-f0-9]{40}$/);
    expect(result.fileName).toBe('demo.mp4');
  });

  it('throws a clean error when Cloudinary upload returns non-2xx', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Bad request', { status: 400 }));
    const jpgFile = new File([new Uint8Array([255, 216, 255])], 'photo.jpg', {
      type: 'image/jpeg',
    });

    await expect(storeCloudMedia(jpgFile, 'blog')).rejects.toThrow('Cloud media upload failed.');
  });
});
