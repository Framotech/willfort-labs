import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[var(--bg-canvas)] px-4 py-20 text-[var(--ink-primary)]">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center shadow-sm sm:p-10">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          404 · Not Found
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
          The page you are looking for does not exist or may have moved. Explore our solutions,
          research notes, or Willfort Academy below.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-[var(--accent-hover)]"
          >
            Home
          </Link>
          <Link
            href="/projects"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)]"
          >
            Solutions
          </Link>
          <Link
            href="/academy"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)]"
          >
            Academy
          </Link>
        </div>
      </div>
    </main>
  );
}
