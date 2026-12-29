import type { Metadata } from 'next';
import Link from 'next/link';
import { SignUp } from '@clerk/nextjs';
import { ArrowLeft } from 'lucide-react';
import ThemeSwitcher from '@/components/shared/ThemeSwitcher';
import BrandLogo from '@/components/ui/BrandLogo';

export const metadata: Metadata = {
  title: 'Create Student Account | Willfort Academy',
  description:
    'Register for a free Willfort Academy student account to enroll in courses, watch lectures, and track progress in your Canvas dashboard.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudentSignUpPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 lg:py-10">
        <div className="flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <ThemeSwitcher compact />
            <Link
              href="/academy"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Academy</span>
            </Link>
          </div>
        </div>

        <div className="my-auto flex flex-col items-center py-10">
          <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-sm sm:p-8">
            <div className="mb-5">
              <p className="text-xs font-semibold text-[var(--accent)]">
                Willfort Academy · Student Registration
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                Create your student account
              </h1>
              <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                Start learning free courses immediately and unlock your personal Canvas dashboard.
              </p>
            </div>

            <SignUp
              routing="path"
              path="/sign-up"
              signInUrl="/sign-in"
              fallbackRedirectUrl="/academy/portal"
              appearance={{
                variables: {
                  colorPrimary: '#2563EB',
                  borderRadius: '12px',
                  fontFamily: 'var(--sans)',
                },
                elements: {
                  rootBox: 'w-full',
                  cardBox: 'w-full shadow-none border-0 bg-transparent',
                  card: 'w-full shadow-none border-0 bg-transparent p-0',
                  header: 'hidden',
                },
              }}
            />

            <p className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-center text-xs text-[var(--ink-muted)]">
              Already enrolled?{' '}
              <Link
                href="/sign-in"
                className="font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                Sign in to Student Portal
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
