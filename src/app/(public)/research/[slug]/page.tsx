import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Clock } from 'lucide-react';
import connectDB from '@/lib/db';
import { sanitizeExternalHref } from '@/lib/schemas';
import Post from '@/models/Post';

interface ResearchDetailView {
  title: string;
  slug: string;
  body: string;
  coverImage?: string;
  category: string;
  researchType?: string;
  domain?: string;
  abstract?: string;
  externalLink?: string;
  citations?: string[];
  tags: string[];
  readTime: number;
  createdAt: string;
}

async function getResearchArticle(slug: string): Promise<ResearchDetailView | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    await connectDB();
    const query = /^[a-f\d]{24}$/i.test(slug)
      ? { _id: slug, published: true }
      : { slug, published: true };
    const post = await Post.findOne(query).lean<ResearchDetailView | null>();
    return post ? (JSON.parse(JSON.stringify(post)) as ResearchDetailView) : null;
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
  const article = await getResearchArticle(slug);
  if (!article) return { title: 'Publication Not Found' };
  return {
    title: article.title,
    description: article.abstract || article.body.slice(0, 160),
  };
}

export default async function ResearchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getResearchArticle(slug);

  if (!article) notFound();

  const publishedDate = new Date(article.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const readMinutes =
    article.readTime > 0
      ? article.readTime
      : Math.max(3, Math.ceil((article.body || '').split(/\s+/).filter(Boolean).length / 220));
  const safeExternalLink = sanitizeExternalHref(article.externalLink);
  const citations = Array.isArray(article.citations) ? article.citations : [];
  const tags = Array.isArray(article.tags) ? article.tags : [];

  return (
    <article className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6">
      <Link
        href="/research"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All Research Publications</span>
      </Link>

      <header className="mt-6 border-b border-[var(--border-subtle)] pb-8">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--ink-muted)]">
          <span className="rounded-full bg-[var(--accent-tint)] px-3 py-1 font-semibold text-[var(--accent)]">
            {article.researchType || article.category}
          </span>
          <span>{article.domain || 'Applied Systems'}</span>
          <span aria-hidden="true">·</span>
          <span>{publishedDate}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {readMinutes} min read
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold leading-[1.12] tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
          {article.title}
        </h1>

        {tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {safeExternalLink && (
          <div className="mt-6">
            <a
              href={safeExternalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>External Paper / DOI</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </header>

      {article.abstract && (
        <section
          aria-label="Abstract"
          className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            Abstract
          </p>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--ink-primary)]">
            {article.abstract}
          </p>
        </section>
      )}

      {article.coverImage && (
        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            sizes="(max-width: 896px) 100vw, 896px"
            priority
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-10 whitespace-pre-wrap text-[16px] leading-[1.9] text-[var(--ink-secondary)]">
        {article.body || 'Publication content is being prepared.'}
      </div>

      {citations.length > 0 && (
        <section
          aria-label="References and citations"
          className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6"
        >
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            References &amp; Citations
          </h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-[var(--ink-secondary)]">
            {citations.map((citation) => {
              const safeHref = sanitizeExternalHref(citation);
              return (
                <li key={citation}>
                  {safeHref ? (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--accent)] underline-offset-4 hover:underline"
                    >
                      {citation}
                    </a>
                  ) : (
                    citation
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </article>
  );
}
