import type { Metadata } from 'next';
import Link from 'next/link';
import { STUDIO_BRAND } from '@/data/landing';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Willfort Labs collects, uses, safeguards, and retains information across our website, partnerships intake, and Willfort Academy.',
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6">
      <header className="border-b border-[var(--border-subtle)] pb-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          Governance &amp; Trust
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-[var(--ink-muted)]">
          Effective Date: December 2026 · {STUDIO_BRAND.name}
        </p>
      </header>

      <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            We collect only the information you explicitly provide when submitting a partnership or
            contact inquiry, leaving a testimonial, or signing into Willfort Academy (such as your
            name, email address, organization, inquiry details, and course progress).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            2. How We Use Information
          </h2>
          <p className="mt-2">
            Information is used solely to respond to research and engineering inquiries, deliver
            Willfort Academy courses and progress tracking, maintain platform security (including
            abuse prevention and rate limiting), and improve our published technical resources. We
            never sell personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            3. Infrastructure &amp; Sub-Processors
          </h2>
          <p className="mt-2">
            Our platform operates on trusted cloud infrastructure providers including Vercel
            (application hosting), MongoDB Atlas (database storage), Clerk (authentication and
            role-based access control), and Cloudinary (media delivery). All traffic is encrypted in
            transit over HTTPS/TLS.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            4. Security, Retention &amp; Your Rights
          </h2>
          <p className="mt-2">
            Access to inquiry records and internal operational systems is strictly limited to
            authorized Willfort Labs personnel via server-side role-based access control. You may
            request access, correction, or deletion of your personal data at any time by contacting{' '}
            <a
              href={`mailto:${STUDIO_BRAND.defaultEmail}`}
              className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
            >
              {STUDIO_BRAND.defaultEmail}
            </a>
            .
          </p>
        </section>

        <div className="border-t border-[var(--border-subtle)] pt-6 text-sm text-[var(--ink-muted)]">
          See also our{' '}
          <Link
            href="/terms"
            className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Terms of Use
          </Link>
          .
        </div>
      </div>
    </article>
  );
}
