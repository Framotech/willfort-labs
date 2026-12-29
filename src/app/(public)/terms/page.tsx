import type { Metadata } from 'next';
import Link from 'next/link';
import { STUDIO_BRAND } from '@/data/landing';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description:
    'Terms governing access to Willfort Labs public publications, software showcases, and Willfort Academy educational materials.',
};

export default function TermsOfUsePage() {
  return (
    <article className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6">
      <header className="border-b border-[var(--border-subtle)] pb-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          Governance &amp; Trust
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
          Terms of Use
        </h1>
        <p className="mt-3 text-sm text-[var(--ink-muted)]">
          Effective Date: December 2026 · {STUDIO_BRAND.name}
        </p>
      </header>

      <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            1. Scope &amp; Acceptance
          </h2>
          <p className="mt-2">
            By accessing Willfort Labs websites, research publications, software showcases, or
            Willfort Academy courses, you agree to comply with these Terms of Use and all applicable
            laws. Separate master service or research agreements govern formal client and
            institutional engagements.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            2. Intellectual Property
          </h2>
          <p className="mt-2">
            Unless explicitly released under an open-source license, all original articles, research
            briefs, visual assets, course curricula, and source materials published by Willfort Labs
            remain the intellectual property of {STUDIO_BRAND.name}. You may cite published research
            with clear attribution.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            3. Research &amp; Clinical Informational Notice
          </h2>
          <p className="mt-2">
            Public technical briefs, prototypes, and educational materials on this site are provided
            for informational and educational purposes only and do not constitute medical diagnosis,
            clinical treatment advice, or regulated professional advice.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            4. Acceptable Use &amp; Accounts
          </h2>
          <p className="mt-2">
            You agree not to attempt unauthorized access to private endpoints, bypass rate limits,
            disrupt platform availability, or redistribute paid Willfort Academy course materials
            without permission.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">5. Contact</h2>
          <p className="mt-2">
            Questions regarding these terms or institutional licensing may be directed to{' '}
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
            href="/privacy"
            className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </div>
      </div>
    </article>
  );
}
