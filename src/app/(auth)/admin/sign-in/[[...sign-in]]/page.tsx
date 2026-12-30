import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SignIn } from '@clerk/nextjs';
import { Activity, ArrowLeft, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pulse Sign In | Willfort',
  robots: {
    index: false,
    follow: false,
  },
};

const WORKSPACE_AREAS = [
  'Products & Tasks',
  'Media Studio',
  'Willfort Academy',
  'Inquiries & Finance',
] as const;

export default function AdminSignInPage() {
  return (
    <main className="relative flex min-h-screen flex-col justify-between bg-[var(--bg-canvas)] px-4 py-8 text-[var(--ink-primary)] sm:px-6 lg:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 50% 0%, var(--accent-tint), transparent 70%)',
        }}
      />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-sm font-semibold text-[var(--ink-primary)] no-underline"
        >
          <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg">
            <Image src="/icon.png" alt="Willfort" fill sizes="32px" className="object-contain" />
          </span>
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">
            Willfort <span className="text-[var(--accent)]">Pulse</span>
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Willfort</span>
        </Link>
      </header>

      <section className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)] shadow-2xs">
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Willfort Pulse · Team Workspace</span>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
            Sign in to Willfort Pulse
          </h1>

          <p className="max-w-md text-[15px] leading-relaxed text-[var(--ink-secondary)]">
            Manage products, stories, Media Studio showcases, Academy courses, inquiries, and
            company operations from one calm workspace.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {WORKSPACE_AREAS.map((area) => (
              <span
                key={area}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)]"
              >
                {area}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5 pt-2 text-xs text-[var(--ink-muted)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
            <span>Private sign-in for authorized Willfort staff and instructors.</span>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-6 lg:justify-end">
          <div className="w-full max-w-[420px] rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="text-xs font-semibold text-[var(--accent)]">Staff Access</p>
                <h2 className="mt-0.5 text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                  Continue with your account
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>

            <SignIn
              routing="path"
              path="/admin/sign-in"
              fallbackRedirectUrl="/admin/dashboard"
              appearance={{
                variables: {
                  colorPrimary: '#2563EB',
                  borderRadius: '12px',
                  fontFamily: 'var(--font-sans)',
                },
                elements: {
                  rootBox: 'w-full',
                  cardBox: 'w-full shadow-none border-0 bg-transparent',
                  card: 'w-full shadow-none border-0 bg-transparent p-0',
                  header: 'hidden',
                  footer: 'hidden',
                  footerAction: 'hidden',
                  footerActionLink: 'hidden',
                },
              }}
            />
          </div>
        </div>
      </section>

      <footer className="relative z-10 mx-auto w-full max-w-5xl text-center text-xs text-[var(--ink-muted)] sm:text-left">
        Looking for your courses?{' '}
        <Link href="/sign-in" className="font-semibold text-[var(--accent)] hover:underline">
          Go to Student Sign In
        </Link>
      </footer>
    </main>
  );
}
