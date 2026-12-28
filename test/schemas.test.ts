import { describe, expect, it } from 'vitest';
import {
  isSafeHttpUrl,
  isSafeMediaOrHttpUrl,
  projectCreateSchema,
  revenueCreateSchema,
  sanitizeExternalHref,
  siteConfigUpdateSchema,
  testimonialCreateSchema,
} from '@/lib/schemas';

describe('URL safety helpers and Zod schemas', () => {
  it('allows only http(s) URLs and safe relative media paths', () => {
    expect(isSafeHttpUrl('https://willfortlabs.com')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,boom')).toBe(false);

    expect(isSafeMediaOrHttpUrl('/media/hero-showcase.mp4')).toBe(true);
    expect(isSafeMediaOrHttpUrl('//evil.example/payload.png')).toBe(false);
    expect(sanitizeExternalHref('javascript:void(0)')).toBeNull();
    expect(sanitizeExternalHref('https://github.com/Framotech')).toBe(
      'https://github.com/Framotech',
    );
  });

  it('rejects javascript: links in projectCreateSchema and strips unknown fields', () => {
    const bad = projectCreateSchema.safeParse({
      name: 'Clinical AI',
      slug: 'clinical-ai',
      image: '/media/hero.png',
      description: 'Applied clinical intelligence',
      liveLink: 'javascript:alert(1)',
    });
    expect(bad.success).toBe(false);

    const good = projectCreateSchema.safeParse({
      name: 'Clinical AI',
      slug: 'clinical-ai',
      image: 'https://res.cloudinary.com/demo/image/upload/v1/card.png',
      description: 'Applied clinical intelligence',
      liveLink: 'https://willfortlabs.com',
      injectedField: 'should-be-stripped',
    });
    expect(good.success).toBe(true);
    if (good.success) {
      expect('injectedField' in good.data).toBe(false);
    }
  });

  it('prevents testimonial self-approval escalation and validates revenue amounts', () => {
    const parsedTestimonial = testimonialCreateSchema.safeParse({
      name: 'Ada',
      role: 'Director',
      message: 'Outstanding engineering partner.',
      approved: true,
      featured: true,
    });
    expect(parsedTestimonial.success).toBe(true);
    if (parsedTestimonial.success) {
      expect('approved' in parsedTestimonial.data).toBe(false);
      expect('featured' in parsedTestimonial.data).toBe(false);
    }

    expect(
      revenueCreateSchema.safeParse({ title: 'Grant', amount: -100, currency: 'USD' }).success,
    ).toBe(false);
    expect(
      siteConfigUpdateSchema.safeParse({ theme: 'dark', email: 'hello@willfortlabs.com' }).success,
    ).toBe(true);
  });
});
