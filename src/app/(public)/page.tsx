import Link from 'next/link';
import { ArrowRight, GraduationCap } from 'lucide-react';
import AboutLabSection from '@/components/sections/AboutLabSection';
import DeepMindsSection from '@/components/sections/DeepMindsSection';
import ExploreSection from '@/components/sections/ExploreSection';
import FocusSection from '@/components/sections/FocusSection';
import HeroSection from '@/components/sections/HeroSection';
import {
  COLLABORATE_CTA,
  ECOSYSTEM_META,
  ECOSYSTEM_PARTNERS,
  type EcosystemPartner,
} from '@/data/landing';
import { ACADEMY_TRACKS } from '@/lib/domain-constants';

function DomainSymbol({ icon }: { icon: EcosystemPartner['icon'] }) {
  switch (icon) {
    case 'clinical':
      return (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 12h4.2l2.1-5.5 3.4 11 2.3-5.5H21" />
        </svg>
      );
    case 'publicHealth':
      return (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <circle cx="5.5" cy="6.5" r="2" />
          <circle cx="18.5" cy="6.5" r="2" />
          <circle cx="12" cy="19.5" r="2" />
          <path d="M9.6 10.2 7.1 8M14.4 10.2 16.9 8M12 15v2.5" />
        </svg>
      );
    case 'enterprise':
      return (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m12 3 8.5 4.75L12 12.5 3.5 7.75 12 3Z" />
          <path d="m3.5 12.25 8.5 4.75 8.5-4.75" />
          <path d="m3.5 16.75 8.5 4.75 8.5-4.75" />
        </svg>
      );
    case 'research':
      return (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3 19.5 12 12 21 4.5 12 12 3Z" />
          <circle cx="12" cy="12" r="2.25" />
          <path d="M12 3v6.75M12 14.25V21" />
        </svg>
      );
  }
}

export default function Home() {
  return (
    <>
      <HeroSection />
      <FocusSection />
      <ExploreSection />
      <DeepMindsSection />
      <AboutLabSection />

      <section
        aria-label="Ecosystem and domains"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
      >
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 sm:pt-16">
          <h2 className="text-center font-sans text-sm font-bold uppercase tracking-[0.16em] text-[var(--accent)] sm:text-[15px]">
            {ECOSYSTEM_META.heading}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ECOSYSTEM_PARTNERS.map((partner) => (
              <div
                key={partner.id}
                className="group flex items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-4 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-[var(--ink-secondary)] ring-1 ring-[var(--border-subtle)] transition-colors duration-200 group-hover:bg-[var(--accent-tint)] group-hover:text-[var(--accent)]">
                  <DomainSymbol icon={partner.icon} />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
                    {partner.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{partner.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-label="Willfort Academy Tracks"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>Willfort Academy</span>
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
                Six Structured Learning &amp; Leadership Tracks
              </h2>
            </div>
            <Link
              href="/academy"
              className="group inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>Explore Academy</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {ACADEMY_TRACKS.map((track, idx) => (
              <Link
                key={track}
                href={`/academy?track=${encodeURIComponent(track)}`}
                className="group flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-4 no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/60"
              >
                <div className="flex items-center gap-3.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-tint)] text-xs font-semibold text-[var(--accent)]">
                    {idx + 1}
                  </span>
                  <span className="text-[15px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent)]">
                    {track}
                  </span>
                </div>
                <ArrowRight
                  className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[var(--bg-elevated)]">
        <div className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 sm:pb-20">
          <div className="relative flex flex-col gap-7 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-7 text-white shadow-[0_24px_60px_-28px_rgba(15,23,42,0.45)] sm:gap-8 sm:p-14 lg:flex-row lg:items-center lg:justify-between lg:p-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl"
            />

            <div className="relative z-10">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-400">
                {COLLABORATE_CTA.eyebrow}
              </p>
              <h2 className="mt-3 max-w-2xl text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-white sm:mt-4 sm:text-4xl">
                {COLLABORATE_CTA.headline}
              </h2>
            </div>

            <div className="relative z-10 flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link
                href={COLLABORATE_CTA.primaryAction.href}
                className="group inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 no-underline shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:w-auto"
              >
                <span>{COLLABORATE_CTA.primaryAction.label}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
              <Link
                href={COLLABORATE_CTA.secondaryAction.href}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white/90 no-underline backdrop-blur-xs transition-all duration-200 hover:border-white/35 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:w-auto"
              >
                {COLLABORATE_CTA.secondaryAction.label}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
