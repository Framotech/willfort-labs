import { describe, expect, it } from 'vitest';
import { parseVideoSource, resolveVideoThumbnail } from '@/lib/video';

describe('parseVideoSource', () => {
  it('parses standard YouTube watch, short, embed, and bare 11-char IDs', () => {
    const watch = parseVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(watch.type).toBe('youtube');
    expect(watch.providerId).toBe('dQw4w9WgXcQ');
    expect(watch.embedUrl).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ');
    expect(watch.thumbnailUrl).toBe('https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');

    expect(parseVideoSource('https://youtu.be/dQw4w9WgXcQ').providerId).toBe('dQw4w9WgXcQ');
    expect(parseVideoSource('https://www.youtube.com/shorts/dQw4w9WgXcQ').providerId).toBe(
      'dQw4w9WgXcQ',
    );
    expect(parseVideoSource('https://www.youtube.com/embed/dQw4w9WgXcQ').providerId).toBe(
      'dQw4w9WgXcQ',
    );
    expect(parseVideoSource('dQw4w9WgXcQ').providerId).toBe('dQw4w9WgXcQ');
  });

  it('parses Vimeo URLs', () => {
    const vimeo = parseVideoSource('https://vimeo.com/123456789');
    expect(vimeo.type).toBe('vimeo');
    expect(vimeo.providerId).toBe('123456789');
    expect(vimeo.embedUrl).toBe('https://player.vimeo.com/video/123456789');
  });

  it('detects direct MP4 URLs and local uploads', () => {
    const mp4 = parseVideoSource('https://res.cloudinary.com/demo/video/upload/lab.mp4?v=1');
    expect(mp4.type).toBe('mp4');
    expect(mp4.playbackUrl).toContain('lab.mp4');
  });

  it('falls back to external or unknown types safely', () => {
    expect(parseVideoSource('https://willfortlabs.com/watch/demo').type).toBe('external');
    expect(parseVideoSource('not a url').type).toBe('unknown');
  });
});

describe('resolveVideoThumbnail', () => {
  it('prefers explicit thumbnail over derived provider thumbnail', () => {
    expect(
      resolveVideoThumbnail(
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        '',
        'https://res.cloudinary.com/demo/image/upload/thumb.png',
      ),
    ).toBe('https://res.cloudinary.com/demo/image/upload/thumb.png');
  });

  it('derives YouTube thumbnail when explicit thumbnail is empty', () => {
    expect(resolveVideoThumbnail('', 'dQw4w9WgXcQ', '')).toBe(
      'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    );
  });
});
