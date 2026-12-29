'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ExternalLink, Search } from 'lucide-react';
import {
  LIFECYCLE_STAGES,
  SOLUTION_DOMAINS,
  type LifecycleStage,
  type SolutionDomain,
} from '@/lib/domain-constants';

export interface SolutionSummary {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  domain: SolutionDomain;
  lifecycleStage: LifecycleStage;
  division: string;
  partnerName: string;
  metrics: string[];
  techStack: string[];
  liveLink: string | null;
  githubLink: string | null;
  featured: boolean;
}

const STAGE_LABEL: Record<LifecycleStage, string> = {
  ideation: 'Ideation',
  research: 'Research',
  prototype: 'Prototype',
  pilot: 'Pilot',
  production: 'Production',
};

const STAGE_BADGE: Record<LifecycleStage, string> = {
  production: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  pilot: 'bg-blue-500/12 text-[var(--accent)] border-blue-500/25',
  prototype: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border-indigo-500/25',
  research: 'bg-teal-500/12 text-[var(--accent-secondary)] border-teal-500/25',
  ideation: 'bg-[var(--bg-surface)] text-[var(--ink-muted)] border-[var(--border-subtle)]',
};

export default function SolutionsCatalogClient({
  solutions,
}: {
  solutions: readonly SolutionSummary[];
}) {
  const [selectedDomain, setSelectedDomain] = useState<'all' | SolutionDomain>('all');
  const [selectedStage, setSelectedStage] = useState<'all' | LifecycleStage>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return solutions.filter((item) => {
      if (selectedDomain !== 'all' && item.domain !== selectedDomain) return false;
      if (selectedStage !== 'all' && item.lifecycleStage !== selectedStage) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.techStack.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [solutions, selectedDomain, selectedStage, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6">
      <header className="max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          Willfort Labs · Applied Systems
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
          Built Solutions &amp; Technical Case Studies
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
          Production platforms, clinical intelligence tools, supply-chain engines, and research
          prototypes engineered for real-world operational reliability.
        </p>
      </header>

      <section
        aria-label="Filter solutions"
        className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search systems, domains, or stack..."
              aria-label="Search solutions"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedStage('all')}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedStage === 'all'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              All Stages
            </button>
            {LIFECYCLE_STAGES.filter((s) => s !== 'ideation').map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setSelectedStage(stage)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedStage === stage
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {STAGE_LABEL[stage]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={() => setSelectedDomain('all')}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedDomain === 'all'
                ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-subtle)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            All Domains
          </button>
          {SOLUTION_DOMAINS.map((domain) => (
            <button
              key={domain}
              type="button"
              onClick={() => setSelectedDomain(domain)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedDomain === domain
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--border-subtle)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {domain}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center">
          <p className="text-base font-semibold text-[var(--ink-primary)]">
            No solutions match your active filters.
          </p>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Clear your search or select another domain or lifecycle stage.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedDomain('all');
              setSelectedStage('all');
              setQuery('');
            }}
            className="mt-5 cursor-pointer rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {item.image && !item.image.endsWith('.mp4') ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[var(--accent-tint)] via-[var(--bg-surface)] to-[var(--accent-secondary-tint)] p-6">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                      {item.division}
                    </span>
                    <span className="text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                      {item.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                    {item.domain}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${STAGE_BADGE[item.lifecycleStage]}`}
                  >
                    {STAGE_LABEL[item.lifecycleStage]}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold tracking-tight text-[var(--ink-primary)]">
                  <Link
                    href={`/solutions/${item.slug}`}
                    className="no-underline transition-colors group-hover:text-[var(--accent)]"
                  >
                    {item.name}
                  </Link>
                </h2>

                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {item.description}
                </p>

                {item.metrics.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.metrics.slice(0, 2).map((metric) => (
                      <span
                        key={metric}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--ink-primary)]"
                      >
                        {metric}
                      </span>
                    ))}
                  </div>
                )}

                {item.techStack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-5">
                  <Link
                    href={`/solutions/${item.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] no-underline transition-colors hover:text-[var(--accent-hover)]"
                  >
                    <span>Case Study</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  {item.liveLink && (
                    <a
                      href={item.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] no-underline hover:text-[var(--ink-primary)]"
                    >
                      <span>Live</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 sm:flex-row sm:items-center sm:p-10">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            Custom Applied Systems
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            Need a clinical, scientific, or enterprise system built to production standards?
          </h2>
        </div>
        <Link
          href="/partnerships"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white no-underline transition-colors hover:bg-[var(--accent-hover)]"
        >
          <span>Partner With Us</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
