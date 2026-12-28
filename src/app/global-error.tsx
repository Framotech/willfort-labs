'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900 antialiased">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
            Willfort Labs
          </p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Application Error
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            We encountered a critical rendering error. Please reload or try again.
          </p>
          {error.digest && (
            <p className="mt-4 font-mono text-xs text-slate-400">Reference: {error.digest}</p>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Reload
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
