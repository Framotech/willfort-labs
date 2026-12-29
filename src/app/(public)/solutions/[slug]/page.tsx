import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, BookOpen, Code2, Layers } from 'lucide-react';
import connectDB from '@/lib/db';
import { sanitizeExternalHref } from '@/lib/schemas';
import Project from '@/models/Project';

interface SolutionDetailView {
  name: string;
  slug: string;
  image: string;
  description: string;
  caseStudy: string;
  architectureSummary?: string;
  division?: string;
  domain?: string;
  lifecycleStage?: string;
  partnerName?: string;
  metrics?: string[];
  githubLink?: string;
  liveLink?: string;
  docsUrl?: string;
  techStack: string[];
  status?: string;
}

async function getSolution(slug: string): Promise<SolutionDetailView | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    await connectDB();
    const query = /^[a-f\d]{24}$/i.test(slug)
      ? { _id: slug, published: true }
      : { slug, published: true };
    const project = await Project.findOne(query).lean<SolutionDetailView | null>();
    return project ? (JSON.parse(JSON.stringify(project)) as SolutionDetailView) : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = await getSolution(slug);
  if (!solution) return { title: 'Solution Not Found' };
  return {
    title: solution.name,
    description: solution.description,
  };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = await getSolution(slug);

  if (!solution) notFound();

  const safeLiveLink = sanitizeExternalHref(solution.liveLink);
  const safeGithubLink = sanitizeExternalHref(solution.githubLink);
  const safeDocsLink = sanitizeExternalHref(solution.docsUrl);
  const metrics = Array.isArray(solution.metrics) ? solution.metrics : [];
  const techStack = Array.isArray(solution.techStack) ? solution.techStack : [];

  return (
    <article className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6">
      <Link
        href="/solutions"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All Solutions</span>
      </Link>

      <header className="mt-6 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-sm">
        {solution.image && !solution.image.endsWith('.mp4') && (
          <div className="relative aspect-[21/9] w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <Image
              src={solution.image}
              alt={solution.name}
              fill
              sizes="(max-width: 1200px) 100vw, 1152px"
              priority
              className="object-cover"
            />
          </div>
        )}

        <div className="p-7 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[var(--accent-tint)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              {solution.domain || 'Enterprise Systems'}
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              {solution.lifecycleStage || 'production'}
            </span>
            {solution.partnerName && (
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                Partner: {solution.partnerName}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
            {solution.name}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            {solution.description}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {safeLiveLink && (
              <a
                href={safeLiveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white no-underline transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Open Live System</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {safeGithubLink && (
              <a
                href={safeGithubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)]"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                <span>Repository</span>
              </a>
            )}
            {safeDocsLink && (
              <a
                href={safeDocsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Documentation</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {metrics.length > 0 && (
        <section
          aria-label="Validation and key metrics"
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {metrics.map((metric) => (
            <div
              key={metric}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
                Validated Outcome
              </p>
              <p className="mt-2 text-base font-semibold text-[var(--ink-primary)]">{metric}</p>
            </div>
          ))}
        </section>
      )}

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 sm:p-9">
            <h2 className="text-xl font-bold tracking-tight text-[var(--ink-primary)]">
              Technical Case Study
            </h2>
            <div className="mt-4 whitespace-pre-wrap text-[15px] leading-[1.85] text-[var(--ink-secondary)]">
              {solution.caseStudy || solution.description}
            </div>
          </section>

          {solution.architectureSummary && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7 sm:p-9">
              <div className="flex items-center gap-2 text-[var(--accent)]">
                <Layers className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-xl font-bold tracking-tight text-[var(--ink-primary)]">
                  System Architecture
                </h2>
              </div>
              <div className="mt-4 whitespace-pre-wrap text-[15px] leading-[1.85] text-[var(--ink-secondary)]">
                {solution.architectureSummary}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              System Profile
            </h2>
            <dl className="mt-4 divide-y divide-[var(--border-subtle)] text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-[var(--ink-muted)]">Division</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  {solution.division || 'Applied Systems'}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[var(--ink-muted)]">Domain</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  {solution.domain || 'Enterprise Systems'}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[var(--ink-muted)]">Stage</dt>
                <dd className="font-mono text-xs font-semibold uppercase text-[var(--accent)]">
                  {solution.lifecycleStage || 'production'}
                </dd>
              </div>
              {solution.partnerName && (
                <div className="flex justify-between py-3">
                  <dt className="text-[var(--ink-muted)]">Partner</dt>
                  <dd className="font-medium text-[var(--ink-primary)]">{solution.partnerName}</dd>
                </div>
              )}
            </dl>
          </div>

          {techStack.length > 0 && (
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                Technology Stack
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {techStack.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-xs text-[var(--ink-primary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Interested in deploying a similar system?
            </h2>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Discuss architecture, pilots, or institutional customization with Willfort Labs.
            </p>
            <Link
              href="/partnerships"
              className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-[var(--accent-hover)]"
            >
              Start a Partnership Inquiry
            </Link>
          </div>
        </aside>
      </div>
    </article>
  );
}
