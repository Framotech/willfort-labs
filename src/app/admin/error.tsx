'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[DevOS Pro] Admin route error:', error.digest || error.name);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
          DevOS Pro Console
        </p>
        <h2 className="mt-3 text-xl font-bold text-[var(--ink-primary)]">
          Unable to load this console module
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          A runtime error occurred while rendering this admin view. Your saved records are safe.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-xs text-[var(--ink-muted)]">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Retry Module
          </button>
          <Link
            href="/admin/dashboard"
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
