'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Willfort Labs] Route error:', error.digest || error.name);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[var(--bg-canvas)] px-4 py-20 text-[var(--ink-primary)]">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center shadow-sm sm:p-10">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          System Notice
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
          An unexpected error interrupted this page. You can retry the request or return to the
          Willfort Labs home page.
        </p>
        {error.digest && (
          <p className="mt-4 font-mono text-xs text-[var(--ink-muted)]">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-2.5 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
