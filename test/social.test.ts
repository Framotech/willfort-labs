import { describe, expect, it } from 'vitest';
import { STUDIO_BRAND } from '@/data/landing';
import { normalizeExternalUrl, normalizeLinkedinUrl } from '@/lib/social';

describe('normalizeLinkedinUrl', () => {
  it('falls back to default LinkedIn URL for empty, null, or # input', () => {
    expect(normalizeLinkedinUrl()).toBe(STUDIO_BRAND.defaultLinkedinUrl);
    expect(normalizeLinkedinUrl(null)).toBe(STUDIO_BRAND.defaultLinkedinUrl);
    expect(normalizeLinkedinUrl('   ')).toBe(STUDIO_BRAND.defaultLinkedinUrl);
    expect(normalizeLinkedinUrl('#')).toBe(STUDIO_BRAND.defaultLinkedinUrl);
  });

  it('preserves full http(s) LinkedIn URLs', () => {
    expect(normalizeLinkedinUrl('https://www.linkedin.com/in/francisamoako')).toBe(
      'https://www.linkedin.com/in/francisamoako',
    );
  });

  it('normalizes schemeless domains, /in/ paths, and bare handles', () => {
    expect(normalizeLinkedinUrl('linkedin.com/in/willfortlabs')).toBe(
      'https://www.linkedin.com/in/willfortlabs',
    );
    expect(normalizeLinkedinUrl('/in/willfortlabs')).toBe(
      'https://www.linkedin.com/in/willfortlabs',
    );
    expect(normalizeLinkedinUrl('@francisamoako')).toBe(
      'https://www.linkedin.com/in/francisamoako',
    );
    expect(normalizeLinkedinUrl('/francisamoako')).toBe(
      'https://www.linkedin.com/in/francisamoako',
    );
  });
});

describe('normalizeExternalUrl', () => {
  it('keeps valid http(s) URLs and upgrades schemeless domains to https', () => {
    expect(normalizeExternalUrl('https://github.com/Framotech')).toBe(
      'https://github.com/Framotech',
    );
    expect(normalizeExternalUrl('github.com/Framotech')).toBe('https://github.com/Framotech');
    expect(normalizeExternalUrl('www.willfortlabs.com')).toBe('https://www.willfortlabs.com');
  });

  it('rejects javascript: and non-URL values with fallback', () => {
    expect(normalizeExternalUrl('javascript:alert(1)', '#')).toBe('#');
    expect(normalizeExternalUrl('data:text/html,<h1>x</h1>', '/')).toBe('/');
    expect(normalizeExternalUrl('', '/fallback')).toBe('/fallback');
  });
});
