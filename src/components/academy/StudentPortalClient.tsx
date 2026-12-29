'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, BookOpen, CheckCircle2, Circle, GraduationCap, PlayCircle } from 'lucide-react';
import VideoPlayer from '@/components/shared/VideoPlayer';
import type { NormalizedCourseModule } from '@/lib/academy';

export interface PortalEnrollmentView {
  enrollmentId: string;
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  track: string;
  instructor: string;
  status: 'active' | 'completed' | 'cancelled';
  progressPercent: number;
  completedLessonIds: string[];
  certificateId: string;
  modules: NormalizedCourseModule[];
}

export default function StudentPortalClient({
  initialEnrollments,
  roleLabel,
}: {
  initialEnrollments: readonly PortalEnrollmentView[];
  roleLabel: string;
}) {
  const [enrollments, setEnrollments] = useState<PortalEnrollmentView[]>([...initialEnrollments]);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string>(
    initialEnrollments[0]?.enrollmentId ?? '',
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialEnrollments[0]?.modules[0]?.lessons[0]?.id ?? '',
  );
  const [savingLessonId, setSavingLessonId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeEnrollment = useMemo(
    () =>
      enrollments.find((item) => item.enrollmentId === selectedEnrollmentId) ??
      enrollments[0] ??
      null,
    [enrollments, selectedEnrollmentId],
  );

  const allLessons = useMemo(
    () => activeEnrollment?.modules.flatMap((mod) => mod.lessons) ?? [],
    [activeEnrollment],
  );

  const activeLesson = useMemo(
    () => allLessons.find((lesson) => lesson.id === selectedLessonId) ?? allLessons[0] ?? null,
    [allLessons, selectedLessonId],
  );

  const completedCount = enrollments.filter((e) => e.status === 'completed').length;

  function handleSelectCourse(enrollment: PortalEnrollmentView) {
    setSelectedEnrollmentId(enrollment.enrollmentId);
    setSelectedLessonId(enrollment.modules[0]?.lessons[0]?.id ?? '');
    setErrorMessage(null);
  }

  async function toggleLessonComplete(lessonId: string) {
    if (!activeEnrollment) return;
    const isAlreadyDone = activeEnrollment.completedLessonIds.includes(lessonId);
    setSavingLessonId(lessonId);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/enrollments/${activeEnrollment.enrollmentId}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, completed: !isAlreadyDone }),
      });

      const updated = (await response.json().catch(() => null)) as {
        error?: string;
        completedLessonIds?: string[];
        progressPercent?: number;
        status?: 'active' | 'completed' | 'cancelled';
        certificateId?: string;
      } | null;

      if (!response.ok || !updated) {
        setErrorMessage(updated?.error || 'Unable to save lesson progress. Please retry.');
        return;
      }

      setEnrollments((prev) =>
        prev.map((item) =>
          item.enrollmentId === activeEnrollment.enrollmentId
            ? {
                ...item,
                completedLessonIds: updated.completedLessonIds ?? item.completedLessonIds,
                progressPercent: updated.progressPercent ?? item.progressPercent,
                status: updated.status ?? item.status,
                certificateId: updated.certificateId ?? item.certificateId,
              }
            : item,
        ),
      );
    } catch {
      setErrorMessage('Network error while saving progress.');
    } finally {
      setSavingLessonId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6">
      <header className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>Willfort Academy · Student LMS</span>
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
            My Learning Portal
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Role: <span className="font-mono text-[var(--ink-primary)]">{roleLabel}</span> ·{' '}
            {enrollments.length} enrolled · {completedCount} completed
          </p>
        </div>

        <Link
          href="/academy"
          className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Browse All Courses</span>
        </Link>
      </header>

      {enrollments.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center">
          <GraduationCap className="mx-auto h-10 w-10 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-[var(--ink-primary)]">
            No enrolled courses yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-secondary)]">
            Explore Willfort Academy&apos;s six engineering and enterprise tracks to enroll and
            start tracking your progress and certificates here.
          </p>
          <Link
            href="/academy"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white no-underline hover:bg-[var(--accent-hover)]"
          >
            Explore Academy Catalog
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Enrolled Courses
            </h2>
            <div className="space-y-3">
              {enrollments.map((item) => {
                const selected = item.enrollmentId === activeEnrollment?.enrollmentId;
                return (
                  <button
                    key={item.enrollmentId}
                    type="button"
                    onClick={() => handleSelectCourse(item)}
                    className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--bg-elevated)] shadow-sm'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[11px] text-[var(--accent)]">
                        {item.track}
                      </span>
                      <span className="font-mono font-semibold text-[var(--ink-primary)]">
                        {item.progressPercent}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-[var(--ink-primary)]">
                      {item.courseTitle}
                    </p>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {activeEnrollment && activeEnrollment.modules.length > 0 && (
              <div className="mt-6 space-y-3">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Syllabus &amp; Lessons
                </h2>
                {activeEnrollment.modules.map((mod) => (
                  <div
                    key={mod.title}
                    className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  >
                    <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-bold text-[var(--ink-primary)]">
                      {mod.title}
                    </div>
                    <ul className="divide-y divide-[var(--border-subtle)]">
                      {mod.lessons.map((lesson) => {
                        const done = activeEnrollment.completedLessonIds.includes(lesson.id);
                        const isCurrent = lesson.id === activeLesson?.id;
                        return (
                          <li key={lesson.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedLessonId(lesson.id)}
                              className={`flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left text-xs transition-colors ${
                                isCurrent
                                  ? 'bg-[var(--accent-tint)] font-semibold text-[var(--accent)]'
                                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                {done ? (
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-emerald-500"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Circle
                                    className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>{lesson.title}</span>
                              </span>
                              {lesson.duration && (
                                <span className="shrink-0 font-mono text-[10px] text-[var(--ink-muted)]">
                                  {lesson.duration}
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </aside>

          {activeEnrollment && (
            <section className="space-y-6 lg:col-span-8">
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
                >
                  {errorMessage}
                </div>
              )}

              {activeEnrollment.status === 'completed' && activeEnrollment.certificateId && (
                <div className="flex flex-col gap-4 rounded-3xl border border-emerald-500/35 bg-emerald-500/10 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <Award
                      className="mt-0.5 h-8 w-8 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
                        Willfort Academy Certificate Earned
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[var(--ink-primary)]">
                        {activeEnrollment.courseTitle}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-[var(--ink-secondary)]">
                        Certificate ID: {activeEnrollment.certificateId}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                {activeLesson?.videoUrl ? (
                  <VideoPlayer title={activeLesson.title} sourceUrl={activeLesson.videoUrl} />
                ) : (
                  <div className="flex aspect-[16/7] flex-col items-center justify-center border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 text-center">
                    <PlayCircle className="h-10 w-10 text-[var(--accent)]" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                      {activeLesson?.title || activeEnrollment.courseTitle}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      Reading &amp; lab module — mark complete once finished.
                    </p>
                  </div>
                )}

                <div className="p-6 sm:p-8">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
                        {activeEnrollment.courseTitle}
                      </p>
                      <h2 className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                        {activeLesson?.title || 'Course Workspace'}
                      </h2>
                    </div>

                    {activeLesson && (
                      <button
                        type="button"
                        disabled={savingLessonId === activeLesson.id}
                        onClick={() => toggleLessonComplete(activeLesson.id)}
                        className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors disabled:opacity-60 ${
                          activeEnrollment.completedLessonIds.includes(activeLesson.id)
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {savingLessonId === activeLesson.id
                            ? 'Saving...'
                            : activeEnrollment.completedLessonIds.includes(activeLesson.id)
                              ? 'Completed'
                              : 'Mark Lesson Complete'}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="mt-6 whitespace-pre-wrap border-t border-[var(--border-subtle)] pt-6 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                    {activeLesson?.content ||
                      'Review the lesson materials and practical engineering objectives, then mark this lesson complete to advance your Willfort Academy completion certificate.'}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
