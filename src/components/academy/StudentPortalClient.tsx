'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { UserButton, useUser } from '@clerk/nextjs';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Menu,
  PlayCircle,
  Send,
  Video,
  X,
} from 'lucide-react';
import ThemeSwitcher from '@/components/shared/ThemeSwitcher';
import VideoPlayer from '@/components/shared/VideoPlayer';
import type { NormalizedCourseModule } from '@/lib/academy';
import { readApiError } from '@/lib/admin-client';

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

export interface PortalLectureView {
  id: string;
  courseId: string;
  title: string;
  description: string;
  provider: string;
  recordingUrl: string;
  slidesUrl: string;
  duration: string;
  moduleTitle: string;
  recordedAt: string;
}

export interface PortalAssignmentView {
  id: string;
  courseId: string;
  title: string;
  instructions: string;
  type: string;
  maxPoints: number;
  dueDate: string;
  submissionType: string;
  attachmentUrl: string;
}

export interface PortalSubmissionView {
  id: string;
  assignmentId: string;
  courseId: string;
  submissionText: string;
  submissionUrl: string;
  attachmentUrl: string;
  status: 'submitted' | 'graded' | 'returned';
  score: number | null;
  feedback: string;
  submittedAt: string;
  gradedAt: string;
}

type GlobalSection = 'dashboard' | 'course' | 'lectures' | 'assignments' | 'grades';
type CourseTab = 'modules' | 'lectures' | 'assignments' | 'grades';

const CARD_BANNERS = [
  'from-blue-600 via-blue-700 to-indigo-800',
  'from-teal-600 via-emerald-700 to-cyan-800',
  'from-indigo-600 via-violet-700 to-purple-800',
  'from-sky-600 via-blue-700 to-slate-800',
  'from-amber-600 via-orange-700 to-rose-800',
  'from-cyan-600 via-teal-700 to-emerald-800',
] as const;

function formatShortDate(iso: string) {
  if (!iso) return 'No due date';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'No due date';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function StudentPortalClient({
  initialEnrollments,
  initialLectures,
  initialAssignments,
  initialSubmissions,
}: {
  initialEnrollments: readonly PortalEnrollmentView[];
  initialLectures: readonly PortalLectureView[];
  initialAssignments: readonly PortalAssignmentView[];
  initialSubmissions: readonly PortalSubmissionView[];
}) {
  const { user } = useUser();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [section, setSection] = useState<GlobalSection>('dashboard');
  const [courseTab, setCourseTab] = useState<CourseTab>('modules');

  const [enrollments, setEnrollments] = useState<PortalEnrollmentView[]>([...initialEnrollments]);
  const [submissions, setSubmissions] = useState<PortalSubmissionView[]>([...initialSubmissions]);

  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    initialEnrollments[0]?.courseId ?? '',
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialEnrollments[0]?.modules[0]?.lessons[0]?.id ?? '',
  );
  const [selectedLectureId, setSelectedLectureId] = useState<string>(initialLectures[0]?.id ?? '');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('');

  const [submissionText, setSubmissionText] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savingLessonId, setSavingLessonId] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  const courseById = useMemo(
    () => new Map(enrollments.map((item) => [item.courseId, item])),
    [enrollments],
  );

  const submissionByAssignmentId = useMemo(
    () => new Map(submissions.map((item) => [item.assignmentId, item])),
    [submissions],
  );

  const activeEnrollment = useMemo(
    () => enrollments.find((item) => item.courseId === selectedCourseId) ?? enrollments[0] ?? null,
    [enrollments, selectedCourseId],
  );

  const courseLessons = useMemo(
    () => activeEnrollment?.modules.flatMap((mod) => mod.lessons) ?? [],
    [activeEnrollment],
  );

  const activeLesson = useMemo(
    () => courseLessons.find((l) => l.id === selectedLessonId) ?? courseLessons[0] ?? null,
    [courseLessons, selectedLessonId],
  );

  const courseLectures = useMemo(
    () =>
      activeEnrollment
        ? initialLectures.filter((l) => l.courseId === activeEnrollment.courseId)
        : [],
    [activeEnrollment, initialLectures],
  );

  const activeLecture = useMemo(() => {
    const pool = section === 'lectures' ? initialLectures : courseLectures;
    return pool.find((l) => l.id === selectedLectureId) ?? pool[0] ?? null;
  }, [section, initialLectures, courseLectures, selectedLectureId]);

  const courseAssignments = useMemo(
    () =>
      activeEnrollment
        ? initialAssignments.filter((a) => a.courseId === activeEnrollment.courseId)
        : [],
    [activeEnrollment, initialAssignments],
  );

  const upcomingAssignments = useMemo(
    () => initialAssignments.filter((a) => !submissionByAssignmentId.has(a.id)).slice(0, 6),
    [initialAssignments, submissionByAssignmentId],
  );

  const gradedSubmissions = useMemo(
    () => submissions.filter((s) => s.status === 'graded'),
    [submissions],
  );

  const openCourseWorkspace = (courseId: string, tab: CourseTab = 'modules') => {
    const found = enrollments.find((e) => e.courseId === courseId);
    setSelectedCourseId(courseId);
    setSelectedLessonId(found?.modules[0]?.lessons[0]?.id ?? '');
    const firstLec = initialLectures.find((l) => l.courseId === courseId);
    setSelectedLectureId(firstLec?.id ?? '');
    setCourseTab(tab);
    setSection('course');
    setBannerError(null);
    setBannerNotice(null);
    setMobileNavOpen(false);
  };

  const openAssignmentComposer = (assignment: PortalAssignmentView) => {
    const existing = submissionByAssignmentId.get(assignment.id);
    setSelectedAssignmentId(assignment.id);
    setSubmissionText(existing?.submissionText ?? '');
    setSubmissionUrl(existing?.submissionUrl ?? '');
    setBannerError(null);
    setBannerNotice(null);
  };

  async function toggleLessonComplete(lessonId: string) {
    if (!activeEnrollment) return;
    const isAlreadyDone = activeEnrollment.completedLessonIds.includes(lessonId);
    setSavingLessonId(lessonId);
    setBannerError(null);

    try {
      const response = await fetch(`/api/enrollments/${activeEnrollment.enrollmentId}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, completed: !isAlreadyDone }),
      });

      if (!response.ok) {
        setBannerError(await readApiError(response, 'Unable to update lesson progress'));
        return;
      }

      const updated = (await response.json()) as {
        completedLessonIds?: string[];
        progressPercent?: number;
        status?: 'active' | 'completed' | 'cancelled';
        certificateId?: string;
      };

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
      setBannerError('Network error while saving progress.');
    } finally {
      setSavingLessonId(null);
    }
  }

  async function handleSubmitAssignment(e: React.FormEvent, assignment: PortalAssignmentView) {
    e.preventDefault();
    setSubmitting(true);
    setBannerError(null);
    setBannerNotice(null);

    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: assignment.id,
          studentName: user?.fullName || user?.firstName || 'Academy Student',
          studentEmail: user?.primaryEmailAddress?.emailAddress || '',
          submissionText,
          submissionUrl,
        }),
      });

      if (!res.ok) {
        setBannerError(await readApiError(res, 'Could not submit assignment'));
        return;
      }

      const saved = (await res.json()) as {
        _id?: string;
        assignmentId?: string;
        courseId?: string;
        submissionText?: string;
        submissionUrl?: string;
        attachmentUrl?: string;
        status?: 'submitted' | 'graded' | 'returned';
        score?: number | null;
        feedback?: string;
        submittedAt?: string;
        gradedAt?: string;
      };

      const nextRow: PortalSubmissionView = {
        id: String(saved._id ?? Date.now()),
        assignmentId: assignment.id,
        courseId: assignment.courseId,
        submissionText: saved.submissionText ?? submissionText,
        submissionUrl: saved.submissionUrl ?? submissionUrl,
        attachmentUrl: saved.attachmentUrl ?? '',
        status: saved.status ?? 'submitted',
        score: typeof saved.score === 'number' ? saved.score : null,
        feedback: saved.feedback ?? '',
        submittedAt: saved.submittedAt ?? new Date().toISOString(),
        gradedAt: saved.gradedAt ?? '',
      };

      setSubmissions((prev) => [
        nextRow,
        ...prev.filter((item) => item.assignmentId !== assignment.id),
      ]);
      setSelectedAssignmentId('');
      setBannerNotice(`Submitted "${assignment.title}" successfully.`);
    } catch {
      setBannerError('Network error while submitting assignment.');
    } finally {
      setSubmitting(false);
    }
  }

  const navItems: readonly {
    key: GlobalSection;
    label: string;
    Icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { key: 'course', label: 'My Courses', Icon: BookOpen, badge: enrollments.length },
    { key: 'lectures', label: 'Panopto Lectures', Icon: Video, badge: initialLectures.length },
    {
      key: 'assignments',
      label: 'Assignments',
      Icon: ClipboardCheck,
      badge: upcomingAssignments.length,
    },
    { key: 'grades', label: 'Grades & Certs', Icon: Award, badge: gradedSubmissions.length },
  ];

  const railContent = (
    <div className="flex h-full flex-col bg-[var(--bg-elevated)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
        <button
          type="button"
          onClick={() => {
            setSection('dashboard');
            setMobileNavOpen(false);
          }}
          className="flex cursor-pointer items-center gap-3 text-left"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-xs">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-[var(--ink-primary)]">
              Willfort Academy
            </div>
            <div className="text-[11px] font-medium text-[var(--ink-muted)]">Student Canvas</div>
          </div>
        </button>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-surface)] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Canvas navigation">
        {navItems.map(({ key, label, Icon, badge }) => {
          const active = section === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSection(key);
                setMobileNavOpen(false);
              }}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[var(--accent-tint)] font-semibold text-[var(--accent)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </span>
              {typeof badge === 'number' && badge > 0 && (
                <span className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                  {badge}
                </span>
              )}
            </button>
          );
        })}

        {enrollments.length > 0 && (
          <div className="pt-5">
            <div className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Enrolled Courses
            </div>
            <div className="space-y-1">
              {enrollments.map((item) => {
                const isSelected =
                  section === 'course' && activeEnrollment?.courseId === item.courseId;
                return (
                  <button
                    key={item.enrollmentId}
                    type="button"
                    onClick={() => openCourseWorkspace(item.courseId, 'modules')}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-[var(--bg-surface)] font-semibold text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <span className="truncate">{item.courseTitle}</span>
                    <span className="shrink-0 text-[11px] font-semibold text-[var(--accent)]">
                      {item.progressPercent}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <div className="space-y-3 border-t border-[var(--border-subtle)] p-4">
        <Link
          href="/academy"
          className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <Compass className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span>Browse Course Catalog</span>
        </Link>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <UserButton />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                {user?.fullName || user?.firstName || 'Student'}
              </div>
              <div className="truncate text-[11px] text-[var(--ink-muted)]">Academy Learner</div>
            </div>
          </div>
          <ThemeSwitcher compact />
        </div>
      </div>
    </div>
  );

  const renderAssignmentCard = (assignment: PortalAssignmentView, showCourseBadge = false) => {
    const submission = submissionByAssignmentId.get(assignment.id);
    const isOpen = selectedAssignmentId === assignment.id;
    const courseName = courseById.get(assignment.courseId)?.courseTitle;

    return (
      <div
        key={assignment.id}
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 font-semibold capitalize text-[var(--accent)]">
                {assignment.type}
              </span>
              {showCourseBadge && courseName && (
                <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 font-medium text-[var(--ink-secondary)]">
                  {courseName}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                Due {formatShortDate(assignment.dueDate)}
              </span>
              <span className="text-[var(--ink-muted)]">· {assignment.maxPoints} pts</span>
            </div>

            <h3 className="mt-2.5 text-base font-bold text-[var(--ink-primary)]">
              {assignment.title}
            </h3>

            {assignment.instructions && (
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-secondary)]">
                {assignment.instructions}
              </p>
            )}

            {assignment.attachmentUrl && (
              <a
                href={assignment.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download Assignment Brief</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="flex flex-col items-end gap-2">
            {submission ? (
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  submission.status === 'graded'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-blue-500/15 text-[var(--accent)]'
                }`}
              >
                {submission.status === 'graded'
                  ? `Graded: ${submission.score ?? 0} / ${assignment.maxPoints}`
                  : 'Submitted'}
              </span>
            ) : (
              <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                Not Submitted
              </span>
            )}

            <button
              type="button"
              onClick={() =>
                isOpen ? setSelectedAssignmentId('') : openAssignmentComposer(assignment)
              }
              className="cursor-pointer rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {isOpen ? 'Close' : submission ? 'View / Resubmit' : 'Submit Work'}
            </button>
          </div>
        </div>

        {submission?.feedback && (
          <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-sm">
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Instructor Feedback
            </div>
            <p className="mt-1 text-[var(--ink-primary)]">{submission.feedback}</p>
          </div>
        )}

        {isOpen && (
          <form
            onSubmit={(e) => handleSubmitAssignment(e, assignment)}
            className="mt-4 space-y-3 border-t border-[var(--border-subtle)] pt-4"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                Written Response or Notes
              </label>
              <textarea
                rows={4}
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                placeholder="Write your answers, reflections, or summary of your work..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]">
                Project / Document Link (Google Drive, Doc, or Live URL)
              </label>
              <input
                type="url"
                value={submissionUrl}
                onChange={(e) => setSubmissionUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{submitting ? 'Submitting...' : 'Submit Assignment'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedAssignmentId('')}
                className="cursor-pointer rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Mobile menu trigger */}
      <button
        type="button"
        aria-label="Open student navigation"
        onClick={() => setMobileNavOpen(true)}
        className="fixed bottom-5 left-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-lg lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] border-r border-[var(--border-subtle)] shadow-2xl">
            {railContent}
          </aside>
        </div>
      )}

      {/* Desktop Canvas Rail */}
      <aside className="fixed top-0 bottom-0 left-0 z-30 hidden w-[264px] border-r border-[var(--border-subtle)] lg:block">
        {railContent}
      </aside>

      {/* Main Canvas Stage */}
      <main className="flex-1 lg:ml-[264px]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
          {bannerError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {bannerError}
            </div>
          )}
          {bannerNotice && (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
            >
              {bannerNotice}
            </div>
          )}

          {/* VIEW 1: CANVAS DASHBOARD HOME */}
          {section === 'dashboard' && (
            <div className="space-y-8">
              <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                    Student Canvas Dashboard
                  </p>
                  <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
                    Welcome back, {user?.firstName || 'Scholar'}
                  </h1>
                  <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                    {enrollments.length} active {enrollments.length === 1 ? 'course' : 'courses'} ·{' '}
                    {upcomingAssignments.length} upcoming{' '}
                    {upcomingAssignments.length === 1 ? 'assignment' : 'assignments'} ·{' '}
                    {initialLectures.length} recorded lectures
                  </p>
                </div>

                <Link
                  href="/academy"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white no-underline hover:bg-[var(--accent-hover)]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Enroll in Another Course</span>
                </Link>
              </header>

              {enrollments.length === 0 ? (
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center">
                  <GraduationCap
                    className="mx-auto h-10 w-10 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <h2 className="mt-4 text-xl font-bold text-[var(--ink-primary)]">
                    Your Canvas dashboard is ready
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-secondary)]">
                    Enroll in any free or paid Willfort Academy course to unlock your modules,
                    Panopto recorded lectures, assignments, and completion certificates here.
                  </p>
                  <Link
                    href="/academy"
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white no-underline hover:bg-[var(--accent-hover)]"
                  >
                    Explore Free &amp; Paid Courses
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
                  {/* Course Cards Grid */}
                  <div className="space-y-4 xl:col-span-8">
                    <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                      Published Courses ({enrollments.length})
                    </h2>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      {enrollments.map((item, idx) => {
                        const lecCount = initialLectures.filter(
                          (l) => l.courseId === item.courseId,
                        ).length;
                        const asgCount = initialAssignments.filter(
                          (a) => a.courseId === item.courseId,
                        ).length;
                        const gradient = CARD_BANNERS[idx % CARD_BANNERS.length];

                        return (
                          <article
                            key={item.enrollmentId}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-md"
                          >
                            <button
                              type="button"
                              onClick={() => openCourseWorkspace(item.courseId, 'modules')}
                              className={`flex h-28 w-full cursor-pointer flex-col justify-between bg-gradient-to-br p-5 text-left text-white ${gradient}`}
                            >
                              <span className="w-fit rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-xs">
                                {item.track}
                              </span>
                              <span className="line-clamp-2 text-base font-bold leading-snug">
                                {item.courseTitle}
                              </span>
                            </button>

                            <div className="flex flex-1 flex-col p-5">
                              <p className="text-xs text-[var(--ink-muted)]">
                                Faculty: {item.instructor}
                              </p>

                              <div className="mt-4">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                  <span className="text-[var(--ink-secondary)]">Progress</span>
                                  <span className="text-[var(--accent)]">
                                    {item.progressPercent}%
                                  </span>
                                </div>
                                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                                  <div
                                    className="h-full rounded-full bg-[var(--accent)] transition-all"
                                    style={{ width: `${item.progressPercent}%` }}
                                  />
                                </div>
                              </div>

                              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs">
                                <div className="flex items-center gap-3 text-[var(--ink-muted)]">
                                  <button
                                    type="button"
                                    onClick={() => openCourseWorkspace(item.courseId, 'lectures')}
                                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--accent)]"
                                  >
                                    <Video className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{lecCount} lectures</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openCourseWorkspace(item.courseId, 'assignments')
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--accent)]"
                                  >
                                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{asgCount} tasks</span>
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => openCourseWorkspace(item.courseId, 'modules')}
                                  className="cursor-pointer font-semibold text-[var(--accent)] hover:underline"
                                >
                                  Open Course &rarr;
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Canvas To-Do & Recent Feedback Sidebar */}
                  <aside className="space-y-6 xl:col-span-4">
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-[var(--ink-primary)]">To Do</h2>
                        <button
                          type="button"
                          onClick={() => setSection('assignments')}
                          className="cursor-pointer text-xs font-semibold text-[var(--accent)] hover:underline"
                        >
                          View All
                        </button>
                      </div>

                      {upcomingAssignments.length === 0 ? (
                        <p className="mt-4 text-xs text-[var(--ink-muted)]">
                          You are all caught up — no pending assignments right now.
                        </p>
                      ) : (
                        <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
                          {upcomingAssignments.map((task) => (
                            <li key={task.id} className="py-3 first:pt-0 last:pb-0">
                              <button
                                type="button"
                                onClick={() => {
                                  openCourseWorkspace(task.courseId, 'assignments');
                                  openAssignmentComposer(task);
                                }}
                                className="w-full cursor-pointer text-left"
                              >
                                <div className="text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--accent)]">
                                  {task.title}
                                </div>
                                <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                                  {courseById.get(task.courseId)?.courseTitle}
                                </div>
                                <div className="mt-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                                  Due {formatShortDate(task.dueDate)} · {task.maxPoints} pts
                                </div>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                          Recent Feedback
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSection('grades')}
                          className="cursor-pointer text-xs font-semibold text-[var(--accent)] hover:underline"
                        >
                          Grades
                        </button>
                      </div>

                      {gradedSubmissions.length === 0 ? (
                        <p className="mt-4 text-xs text-[var(--ink-muted)]">
                          Graded assignments and instructor comments will appear here.
                        </p>
                      ) : (
                        <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
                          {gradedSubmissions.slice(0, 4).map((sub) => {
                            const asg = initialAssignments.find((a) => a.id === sub.assignmentId);
                            return (
                              <li key={sub.id} className="py-3 first:pt-0 last:pb-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                                    {asg?.title || 'Assignment'}
                                  </span>
                                  <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                    {sub.score ?? 0}/{asg?.maxPoints ?? 100}
                                  </span>
                                </div>
                                {sub.feedback && (
                                  <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                                    {sub.feedback}
                                  </p>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </aside>
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: COURSE WORKSPACE (CANVAS TABS: MODULES · PANOPTO LECTURES · ASSIGNMENTS · GRADES) */}
          {section === 'course' && (
            <div className="space-y-6">
              {!activeEnrollment ? (
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center">
                  <p className="text-base font-semibold text-[var(--ink-primary)]">
                    No enrolled courses yet.
                  </p>
                  <Link
                    href="/academy"
                    className="mt-4 inline-flex rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white no-underline"
                  >
                    Browse Courses
                  </Link>
                </div>
              ) : (
                <>
                  <header className="space-y-4 border-b border-[var(--border-subtle)] pb-5">
                    <button
                      type="button"
                      onClick={() => setSection('dashboard')}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--accent)]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Back to Dashboard</span>
                    </button>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <span className="rounded-full bg-[var(--accent-tint)] px-3 py-0.5 text-xs font-semibold text-[var(--accent)]">
                          {activeEnrollment.track}
                        </span>
                        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
                          {activeEnrollment.courseTitle}
                        </h1>
                        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                          Instructor: {activeEnrollment.instructor} · Progress:{' '}
                          <span className="font-semibold text-[var(--accent)]">
                            {activeEnrollment.progressPercent}%
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1">
                        {(
                          [
                            { key: 'modules', label: 'Modules & Lessons' },
                            {
                              key: 'lectures',
                              label: `Panopto Lectures (${courseLectures.length})`,
                            },
                            {
                              key: 'assignments',
                              label: `Assignments (${courseAssignments.length})`,
                            },
                            { key: 'grades', label: 'Grades & Cert' },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => setCourseTab(tab.key)}
                            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                              courseTab === tab.key
                                ? 'bg-[var(--accent)] text-white'
                                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </header>

                  {/* Sub-tab: Modules & Lessons */}
                  {courseTab === 'modules' && (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      <aside className="space-y-3 lg:col-span-4">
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
                                const done = activeEnrollment.completedLessonIds.includes(
                                  lesson.id,
                                );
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
                                        <span className="shrink-0 text-[11px] text-[var(--ink-muted)]">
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
                      </aside>

                      <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] lg:col-span-8">
                        {activeLesson?.videoUrl ? (
                          <VideoPlayer
                            title={activeLesson.title}
                            sourceUrl={activeLesson.videoUrl}
                          />
                        ) : (
                          <div className="flex aspect-[16/7] flex-col items-center justify-center border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 text-center">
                            <PlayCircle
                              className="h-10 w-10 text-[var(--accent)]"
                              aria-hidden="true"
                            />
                            <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                              {activeLesson?.title || activeEnrollment.courseTitle}
                            </p>
                            <p className="mt-1 text-xs text-[var(--ink-muted)]">
                              Reading &amp; practical study guide — mark complete when ready.
                            </p>
                          </div>
                        )}

                        <div className="p-6 sm:p-8">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
                              {activeLesson?.title || 'Course Overview'}
                            </h2>
                            {activeLesson && (
                              <button
                                type="button"
                                disabled={savingLessonId === activeLesson.id}
                                onClick={() => toggleLessonComplete(activeLesson.id)}
                                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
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

                          <div className="mt-5 whitespace-pre-wrap border-t border-[var(--border-subtle)] pt-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                            {activeLesson?.content ||
                              'Work through the session materials and objectives, then mark this lesson complete to progress toward your Willfort Academy certificate.'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sub-tab: Panopto & Recorded Lectures */}
                  {courseTab === 'lectures' && (
                    <div className="space-y-6">
                      {courseLectures.length === 0 ? (
                        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-10 text-center text-sm text-[var(--ink-muted)]">
                          No recorded lectures or Panopto sessions have been uploaded for this
                          course yet.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                          <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] lg:col-span-8">
                            {activeLecture && (
                              <>
                                <VideoPlayer
                                  title={activeLecture.title}
                                  sourceUrl={activeLecture.recordingUrl}
                                />
                                <div className="p-6">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                                    <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 font-semibold capitalize text-[var(--accent)]">
                                      {activeLecture.provider}
                                    </span>
                                    {activeLecture.moduleTitle && (
                                      <span>{activeLecture.moduleTitle}</span>
                                    )}
                                    {activeLecture.duration && (
                                      <span>· {activeLecture.duration}</span>
                                    )}
                                    {activeLecture.recordedAt && (
                                      <span>· {formatShortDate(activeLecture.recordedAt)}</span>
                                    )}
                                  </div>
                                  <h2 className="mt-2 text-xl font-bold text-[var(--ink-primary)]">
                                    {activeLecture.title}
                                  </h2>
                                  {activeLecture.description && (
                                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                                      {activeLecture.description}
                                    </p>
                                  )}
                                  {activeLecture.slidesUrl && (
                                    <a
                                      href={activeLecture.slidesUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--accent)] hover:text-[var(--accent)]"
                                    >
                                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Download Lecture Slides</span>
                                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                  )}
                                </div>
                              </>
                            )}
                          </div>

                          <div className="space-y-2.5 lg:col-span-4">
                            {courseLectures.map((lecture) => {
                              const selected = activeLecture?.id === lecture.id;
                              return (
                                <button
                                  key={lecture.id}
                                  type="button"
                                  onClick={() => setSelectedLectureId(lecture.id)}
                                  className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
                                    selected
                                      ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
                                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                                    <span className="font-semibold capitalize text-[var(--accent)]">
                                      {lecture.provider}
                                    </span>
                                    <span>{lecture.duration || 'Recording'}</span>
                                  </div>
                                  <div className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                                    {lecture.title}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sub-tab: Assignments */}
                  {courseTab === 'assignments' && (
                    <div className="space-y-4">
                      {courseAssignments.length === 0 ? (
                        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-10 text-center text-sm text-[var(--ink-muted)]">
                          No assignments posted for this course yet.
                        </div>
                      ) : (
                        courseAssignments.map((assignment) => renderAssignmentCard(assignment))
                      )}
                    </div>
                  )}

                  {/* Sub-tab: Grades & Certificate */}
                  {courseTab === 'grades' && (
                    <div className="space-y-6">
                      {activeEnrollment.status === 'completed' &&
                        activeEnrollment.certificateId && (
                          <div className="flex items-start gap-4 rounded-3xl border border-emerald-500/35 bg-emerald-500/10 p-6">
                            <Award
                              className="mt-0.5 h-8 w-8 shrink-0 text-emerald-500"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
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
                        )}

                      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-muted)]">
                            <tr>
                              <th className="px-5 py-3">Assignment</th>
                              <th className="px-5 py-3">Due Date</th>
                              <th className="px-5 py-3">Status</th>
                              <th className="px-5 py-3">Score</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-subtle)]">
                            {courseAssignments.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={4}
                                  className="px-5 py-8 text-center text-xs text-[var(--ink-muted)]"
                                >
                                  No graded assignments yet.
                                </td>
                              </tr>
                            ) : (
                              courseAssignments.map((a) => {
                                const sub = submissionByAssignmentId.get(a.id);
                                return (
                                  <tr key={a.id}>
                                    <td className="px-5 py-3.5 font-semibold text-[var(--ink-primary)]">
                                      {a.title}
                                    </td>
                                    <td className="px-5 py-3.5 text-xs text-[var(--ink-muted)]">
                                      {formatShortDate(a.dueDate)}
                                    </td>
                                    <td className="px-5 py-3.5 text-xs capitalize">
                                      {sub ? sub.status : 'Not submitted'}
                                    </td>
                                    <td className="px-5 py-3.5 font-semibold">
                                      {sub?.status === 'graded'
                                        ? `${sub.score ?? 0} / ${a.maxPoints}`
                                        : `— / ${a.maxPoints}`}
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* VIEW 3: GLOBAL PANOPTO & RECORDED LECTURES */}
          {section === 'lectures' && (
            <div className="space-y-6">
              <header className="border-b border-[var(--border-subtle)] pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                  Panopto &amp; Class Recordings
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                  Recorded Lectures Library
                </h1>
              </header>

              {initialLectures.length === 0 ? (
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center text-sm text-[var(--ink-muted)]">
                  Recorded lectures uploaded by your instructors will appear here.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] lg:col-span-8">
                    {activeLecture && (
                      <>
                        <VideoPlayer
                          title={activeLecture.title}
                          sourceUrl={activeLecture.recordingUrl}
                        />
                        <div className="p-6">
                          <div className="text-xs font-semibold text-[var(--accent)]">
                            {courseById.get(activeLecture.courseId)?.courseTitle}
                          </div>
                          <h2 className="mt-1 text-xl font-bold text-[var(--ink-primary)]">
                            {activeLecture.title}
                          </h2>
                          {activeLecture.description && (
                            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                              {activeLecture.description}
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="space-y-2.5 lg:col-span-4">
                    {initialLectures.map((lecture) => (
                      <button
                        key={lecture.id}
                        type="button"
                        onClick={() => setSelectedLectureId(lecture.id)}
                        className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
                          activeLecture?.id === lecture.id
                            ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-[var(--accent)]">
                          {courseById.get(lecture.courseId)?.courseTitle}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                          {lecture.title}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 4: GLOBAL ASSIGNMENTS */}
          {section === 'assignments' && (
            <div className="space-y-6">
              <header className="border-b border-[var(--border-subtle)] pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                  Coursework &amp; Deadlines
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                  All Assignments
                </h1>
              </header>

              {initialAssignments.length === 0 ? (
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center text-sm text-[var(--ink-muted)]">
                  No assignments have been assigned across your courses yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {initialAssignments.map((assignment) => renderAssignmentCard(assignment, true))}
                </div>
              )}
            </div>
          )}

          {/* VIEW 5: GLOBAL GRADES & CERTIFICATES */}
          {section === 'grades' && (
            <div className="space-y-6">
              <header className="border-b border-[var(--border-subtle)] pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                  Academic Record
                </p>
                <h1 className="mt-1 text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                  Grades &amp; Certificates
                </h1>
              </header>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {enrollments.map((item) => (
                  <div
                    key={item.enrollmentId}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[var(--accent)]">{item.track}</p>
                        <h3 className="mt-1 text-base font-bold text-[var(--ink-primary)]">
                          {item.courseTitle}
                        </h3>
                      </div>
                      <span className="rounded-full bg-[var(--accent-tint)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
                        {item.progressPercent}%
                      </span>
                    </div>
                    {item.certificateId ? (
                      <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="font-mono">{item.certificateId}</span>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-[var(--ink-muted)]">
                        Complete all course lessons to unlock your verified certificate.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
