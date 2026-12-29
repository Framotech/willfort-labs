import type { Metadata } from 'next';
import Link from 'next/link';
import { SignIn } from '@clerk/nextjs';
import { ArrowLeft, Award, BookOpen, CalendarCheck, Video } from 'lucide-react';
import ThemeSwitcher from '@/components/shared/ThemeSwitcher';
import BrandLogo from '@/components/ui/BrandLogo';

export const metadata: Metadata = {
  title: 'Student Sign In | Willfort Academy',
  description:
    'Sign in to your Willfort Academy student workspace to access courses, recorded lectures, assignments, and verified certificates.',
  robots: {
    index: false,
    follow: false,
  },
};

const HIGHLIGHTS = [
  {
    Icon: BookOpen,
    title: 'Your Personal Course Canvas',
    detail:
      'All enrolled courses, learning modules, and progress milestones in one calm dashboard.',
  },
  {
    Icon: Video,
    title: 'Recorded Lectures & Panopto',
    detail: 'Watch class recordings, demonstrations, and downloadable lecture slides anytime.',
  },
  {
    Icon: CalendarCheck,
    title: 'Assignments & Faculty Feedback',
    detail: 'Submit practical coursework, track due dates, and review grades and comments.',
  },
  {
    Icon: Award,
    title: 'Verified Completion Certificates',
    detail: 'Earn verifiable Willfort Academy credentials as you finish each program.',
  },
] as const;

export default function StudentSignInPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 sm:px-6 lg:py-10">
        {/* Top bar */}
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

        {/* Main 2-column institutional canvas sign-in */}
        <div className="my-auto grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12 lg:gap-14">
          <section className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-tint)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)]">
              Willfort Academy · Student Learning Portal
            </div>

            <h1 className="text-3xl leading-[1.12] font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
              Welcome back to your learning dashboard.
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[var(--ink-secondary)]">
              Sign in to enter your institutional Canvas workspace — continue your enrolled courses,
              replay recorded lectures, submit assignments, and download certificates.
            </p>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              {HIGHLIGHTS.map(({ Icon, title, detail }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-tint)] text-[var(--accent)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">{title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col items-center lg:col-span-6">
            <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-sm sm:p-8">
              <div className="mb-5">
                <p className="text-xs font-semibold text-[var(--accent)]">Student Sign In</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-[var(--ink-primary)]">
                  Access Willfort Academy
                </h2>
              </div>

              <SignIn
                routing="path"
                path="/sign-in"
                signUpUrl="/sign-up"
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
                New to Willfort Academy?{' '}
                <Link
                  href="/sign-up"
                  className="font-semibold text-[var(--accent)] no-underline hover:underline"
                >
                  Create your free student account
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
