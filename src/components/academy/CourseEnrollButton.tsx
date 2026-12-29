'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ExternalLink, GraduationCap } from 'lucide-react';
import type { EnrollmentMode } from '@/lib/domain-constants';

interface CourseEnrollButtonProps {
  courseId: string;
  slug: string;
  enrollmentMode: EnrollmentMode;
  enrollmentStatus: 'open' | 'waitlist' | 'closed';
  externalLink: string | null;
  alreadyEnrolled: boolean;
}

export default function CourseEnrollButton({
  courseId,
  slug,
  enrollmentMode,
  enrollmentStatus,
  externalLink,
  alreadyEnrolled,
}: CourseEnrollButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (alreadyEnrolled) {
    return (
      <button
        type="button"
        onClick={() => router.push('/academy/portal')}
        className="mt-6 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
      >
        <GraduationCap className="h-4 w-4" aria-hidden="true" />
        <span>Continue in Student Portal</span>
      </button>
    );
  }

  if (enrollmentStatus === 'closed') {
    return (
      <button
        type="button"
        disabled
        className="mt-6 inline-flex min-h-[44px] w-full cursor-not-allowed items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--ink-muted)]"
      >
        Enrollment Closed
      </button>
    );
  }

  if ((enrollmentMode === 'external' || enrollmentMode === 'cohort') && externalLink) {
    const label = enrollmentStatus === 'waitlist' ? 'Join Cohort Waitlist' : 'Enroll via Checkout';
    return (
      <a
        href={externalLink}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white no-underline transition-colors hover:bg-[var(--accent-hover)]"
      >
        <span>{label}</span>
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
      </a>
    );
  }

  async function handleNativeEnroll() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      });

      if (response.status === 401) {
        router.push(`/sign-in?redirect_url=${encodeURIComponent(`/academy/${slug}`)}`);
        return;
      }

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error || 'Could not complete enrollment. Please try again.');
        return;
      }

      router.push('/academy/portal');
      router.refresh();
    } catch {
      setError('Network error while enrolling. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        disabled={loading}
        onClick={handleNativeEnroll}
        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>
          {loading
            ? 'Enrolling...'
            : enrollmentStatus === 'waitlist'
              ? 'Join Waitlist'
              : 'Enroll in Student LMS'}
        </span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}
