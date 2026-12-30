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
    console.error('[Willfort Pulse] Admin route error:', error.digest || error.name);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          Willfort Pulse
        </p>
        <h2 className="mt-3 text-xl font-bold text-[var(--ink-primary)]">
          Something went wrong loading this page
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          An unexpected issue interrupted this view. All of your saved work is safe.
        </p>
        {error.digest && (
          <p className="mt-3 text-xs text-[var(--ink-muted)]">Reference: {error.digest}</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Try Again
          </button>
          <Link
            href="/admin/dashboard"
            className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
