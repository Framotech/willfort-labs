'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Search } from 'lucide-react';
import { RESEARCH_TYPES, type ResearchType } from '@/lib/domain-constants';

export interface ResearchPublication {
  id: string;
  title: string;
  slug: string;
  researchType: ResearchType;
  domain: string;
  abstract: string;
  coverImage: string;
  readTime: number;
  tags: string[];
  publishedDate: string;
  hasSlugPage: boolean;
}

export default function ResearchHubClient({
  publications,
}: {
  publications: readonly ResearchPublication[];
}) {
  const [selectedType, setSelectedType] = useState<'all' | ResearchType>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications.filter((item) => {
      if (selectedType !== 'all' && item.researchType !== selectedType) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.abstract.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [publications, selectedType, query]);

  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6">
      <header className="max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          Willfort DeepMinds · Applied Research
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
          Research Papers, Clinical Briefs &amp; Architecture Notes
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
          Evidence-led explorations across clinical intelligence, health data science, supply-chain
          operations, and production software systems.
        </p>
      </header>

      <section
        aria-label="Filter research publications"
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
              placeholder="Search papers, topics, or domains..."
              aria-label="Search research publications"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedType === 'all'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              All Publications
            </button>
            {RESEARCH_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedType === type
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center">
          <p className="text-base font-semibold text-[var(--ink-primary)]">
            No research publications match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedType('all');
              setQuery('');
            }}
            className="mt-5 cursor-pointer rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Show All Publications
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {lead && (
            <article className="group grid grid-cols-1 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-xs transition-all duration-300 hover:border-[var(--accent)]/60 lg:grid-cols-12">
              <div className="relative min-h-[220px] bg-gradient-to-br from-[var(--accent-tint)] via-[var(--bg-surface)] to-[var(--accent-secondary-tint)] lg:col-span-5">
                {lead.coverImage ? (
                  <Image
                    src={lead.coverImage}
                    alt={lead.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full flex-col justify-between p-8">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Featured Publication
                    </span>
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      {lead.domain}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--ink-muted)]">
                    <span className="rounded-full bg-[var(--accent-tint)] px-3 py-0.5 font-semibold text-[var(--accent)]">
                      {lead.researchType}
                    </span>
                    <span>{lead.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {lead.readTime} min read
                    </span>
                    {lead.publishedDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{lead.publishedDate}</span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-4 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
                    {lead.hasSlugPage ? (
                      <Link
                        href={`/research/${lead.slug}`}
                        className="no-underline transition-colors group-hover:text-[var(--accent)]"
                      >
                        {lead.title}
                      </Link>
                    ) : (
                      lead.title
                    )}
                  </h2>

                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                    {lead.abstract}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
                  <div className="flex flex-wrap gap-1.5">
                    {lead.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {lead.hasSlugPage && (
                    <Link
                      href={`/research/${lead.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] no-underline hover:text-[var(--accent-hover)]"
                    >
                      <span>Read Publication</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          )}

          {rest.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((pub) => (
                <article
                  key={pub.id}
                  className="group flex flex-col justify-between rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                      <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
                        {pub.researchType}
                      </span>
                      <span>{pub.readTime} min</span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight text-[var(--ink-primary)]">
                      {pub.hasSlugPage ? (
                        <Link
                          href={`/research/${pub.slug}`}
                          className="no-underline transition-colors group-hover:text-[var(--accent)]"
                        >
                          {pub.title}
                        </Link>
                      ) : (
                        pub.title
                      )}
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {pub.abstract}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs">
                    <span className="font-mono text-[var(--ink-muted)]">{pub.domain}</span>
                    {pub.hasSlugPage ? (
                      <Link
                        href={`/research/${pub.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] no-underline hover:text-[var(--accent-hover)]"
                      >
                        <span>Read</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="font-mono text-[var(--ink-muted)]">Studio Brief</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
