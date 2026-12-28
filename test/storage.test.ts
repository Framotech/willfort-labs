import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MAX_IMAGE_BYTES,
  MediaValidationError,
  matchesMagicBytes,
  storeCloudMedia,
} from '@/lib/media/storage';

const PNG_HEADER = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const JPEG_HEADER = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const MP4_HEADER = new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73]);

describe('matchesMagicBytes', () => {
  it('validates supported image and video magic-byte signatures', () => {
    expect(matchesMagicBytes('image/png', PNG_HEADER)).toBe(true);
    expect(matchesMagicBytes('image/jpeg', JPEG_HEADER)).toBe(true);
    expect(matchesMagicBytes('video/mp4', MP4_HEADER)).toBe(true);
    expect(
      matchesMagicBytes('image/gif', new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])),
    ).toBe(true);
    expect(
      matchesMagicBytes(
        'image/webp',
        new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]),
      ),
    ).toBe(true);
  });

  it('rejects spoofed payloads whose bytes do not match declared MIME type', () => {
    const htmlBytes = new TextEncoder().encode('<script>alert(1)</script>');
    expect(matchesMagicBytes('image/png', htmlBytes)).toBe(false);
    expect(matchesMagicBytes('image/jpeg', PNG_HEADER)).toBe(false);
    expect(matchesMagicBytes('video/mp4', htmlBytes)).toBe(false);
  });
});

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

  it('rejects unsupported MIME types, empty files, oversized files, and spoofed bytes', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const badMime = new File(['<svg/>'], 'evil.svg', { type: 'image/svg+xml' });
    await expect(storeCloudMedia(badMime, 'projects')).rejects.toThrow(MediaValidationError);

    const emptyPng = new File([], 'empty.png', { type: 'image/png' });
    await expect(storeCloudMedia(emptyPng, 'projects')).rejects.toThrow('Uploaded file is empty');

    const spoofedPng = new File(['<html>not a png</html>'], 'fake.png', { type: 'image/png' });
    await expect(storeCloudMedia(spoofedPng, 'projects')).rejects.toThrow(
      'File content does not match declared media type',
    );

    const hugeBytes = new Uint8Array(MAX_IMAGE_BYTES + 1);
    hugeBytes.set(PNG_HEADER);
    const hugePng = new File([hugeBytes], 'huge.png', { type: 'image/png' });
    await expect(storeCloudMedia(hugePng, 'projects')).rejects.toThrow('File exceeds maximum');

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fails closed when cloud name or upload credentials are missing', async () => {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    const pngFile = new File([PNG_HEADER], 'cover.png', { type: 'image/png' });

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

    const pngFile = new File([PNG_HEADER], 'cover.png', { type: 'image/png' });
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

    const mp4File = new File([MP4_HEADER], 'demo.mp4', { type: 'video/mp4' });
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
    const jpgFile = new File([JPEG_HEADER], 'photo.jpg', { type: 'image/jpeg' });

    await expect(storeCloudMedia(jpgFile, 'blog')).rejects.toThrow('Cloud media upload failed.');
  });
});
