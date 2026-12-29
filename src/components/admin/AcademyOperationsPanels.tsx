'use client';

import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, ExternalLink, Plus, Trash2, Video, X } from 'lucide-react';
import AdminMediaUpload from '@/components/admin/AdminMediaUpload';
import { readApiError } from '@/lib/admin-client';
import {
  ASSIGNMENT_TYPES,
  LECTURE_PROVIDERS,
  SUBMISSION_TYPES,
  type AssignmentType,
  type LectureProvider,
  type SubmissionType,
} from '@/lib/domain-constants';

export interface CourseOption {
  _id: string;
  title: string;
}

export interface AdminLectureRecord {
  _id: string;
  courseId: { _id?: string; title?: string } | string;
  title: string;
  description: string;
  provider: LectureProvider;
  recordingUrl: string;
  slidesUrl: string;
  duration: string;
  moduleTitle: string;
  recordedAt?: string;
  published: boolean;
}

export interface AdminAssignmentRecord {
  _id: string;
  courseId: { _id?: string; title?: string } | string;
  title: string;
  instructions: string;
  type: AssignmentType;
  maxPoints: number;
  dueDate?: string;
  submissionType: SubmissionType;
  attachmentUrl: string;
  published: boolean;
}

export interface AdminSubmissionRecord {
  _id: string;
  assignmentId: { _id?: string; title?: string; maxPoints?: number } | string;
  courseId: { _id?: string; title?: string } | string;
  clerkUserId: string;
  studentName: string;
  studentEmail: string;
  submissionText: string;
  submissionUrl: string;
  status: 'submitted' | 'graded' | 'returned';
  score?: number | null;
  feedback: string;
  submittedAt?: string;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]';
const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-[var(--ink-secondary)]';

function resolveCourseTitle(
  ref: { _id?: string; title?: string } | string,
  courses: CourseOption[],
) {
  if (typeof ref === 'object' && ref?.title) return ref.title;
  const id = typeof ref === 'object' ? String(ref?._id || '') : String(ref || '');
  return courses.find((c) => c._id === id)?.title || 'Unknown Course';
}

export function PanoptoLecturesPanel({
  courses,
  lectures,
  loading,
  onReload,
  onError,
}: {
  courses: CourseOption[];
  lectures: AdminLectureRecord[];
  loading: boolean;
  onReload: () => Promise<void>;
  onError: (msg: string | null) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    courseId: courses[0]?._id ?? '',
    title: '',
    description: '',
    provider: 'panopto' as LectureProvider,
    recordingUrl: '',
    slidesUrl: '',
    duration: '',
    moduleTitle: '',
    recordedAt: new Date().toISOString().split('T')[0],
    published: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    onError(null);
    try {
      const res = await fetch('/api/lectures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          courseId: form.courseId || courses[0]?._id,
          recordedAt: form.recordedAt || undefined,
        }),
      });
      if (!res.ok) {
        onError(await readApiError(res, 'Failed to upload lecture recording'));
        return;
      }
      setShowForm(false);
      setForm({
        courseId: courses[0]?._id ?? '',
        title: '',
        description: '',
        provider: 'panopto',
        recordingUrl: '',
        slidesUrl: '',
        duration: '',
        moduleTitle: '',
        recordedAt: new Date().toISOString().split('T')[0],
        published: true,
      });
      await onReload();
    } catch {
      onError('Network error while saving lecture recording.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this recorded lecture?')) return;
    onError(null);
    try {
      const res = await fetch(`/api/lectures/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        onError(await readApiError(res, 'Failed to delete lecture'));
        return;
      }
      await onReload();
    } catch {
      onError('Network error while deleting lecture.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[var(--ink-primary)]">
            Panopto &amp; Recorded Lectures
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Attach Panopto embed/viewer links, uploaded MP4 recordings, YouTube sessions, and
            lecture slides directly to enrolled student Canvas dashboards.
          </p>
        </div>
        <button
          type="button"
          disabled={courses.length === 0}
          onClick={() => {
            setForm((prev) => ({ ...prev, courseId: prev.courseId || courses[0]?._id || '' }));
            setShowForm(true);
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Upload Panopto / Lecture
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--ink-primary)]">
                Add Panopto / Recorded Lecture
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowForm(false)}
                className="cursor-pointer rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Course *</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.courseId}
                    onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                    required
                  >
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Provider</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.provider}
                    onChange={(e) =>
                      setForm({ ...form, provider: e.target.value as LectureProvider })
                    }
                  >
                    {LECTURE_PROVIDERS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Lecture Title *</label>
                <input
                  className={INPUT_CLASS}
                  value={form.title}
                  placeholder="Week 2 Lecture: Clinical Signal Workflows"
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Panopto Embed/Viewer Link or Video URL *</label>
                <input
                  className={INPUT_CLASS}
                  value={form.recordingUrl}
                  placeholder="https://institution.hosted.panopto.com/Panopto/Pages/Viewer.aspx?id=..."
                  onChange={(e) => setForm({ ...form, recordingUrl: e.target.value })}
                  required
                />
                <div className="mt-2">
                  <AdminMediaUpload
                    label="Or Upload MP4 Lecture Video"
                    namespace="academy-lectures"
                    accept="video/mp4"
                    onUploaded={(url) =>
                      setForm((curr) => ({ ...curr, provider: 'mp4', recordingUrl: url }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Module / Week</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.moduleTitle}
                    placeholder="Week 2"
                    onChange={(e) => setForm({ ...form, moduleTitle: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Duration</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.duration}
                    placeholder="48 min"
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Recorded Date</label>
                  <input
                    type="date"
                    className={INPUT_CLASS}
                    value={form.recordedAt}
                    onChange={(e) => setForm({ ...form, recordedAt: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Slides / Handout Link (optional)</label>
                <input
                  className={INPUT_CLASS}
                  value={form.slidesUrl}
                  placeholder="https://..."
                  onChange={(e) => setForm({ ...form, slidesUrl: e.target.value })}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Session Notes / Summary</label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Visible to enrolled students immediately
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {saving ? 'Uploading...' : 'Publish Lecture'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink-secondary)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-xs text-[var(--ink-muted)]">
          Loading recorded lectures...
        </div>
      ) : lectures.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-10 text-center text-sm text-[var(--ink-muted)]">
          No Panopto or recorded lectures uploaded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {lectures.map((lecture) => (
            <div
              key={lecture._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 font-semibold capitalize text-[var(--accent)]">
                    <Video className="h-3 w-3" aria-hidden="true" />
                    {lecture.provider}
                  </span>
                  <span className="font-medium text-[var(--ink-muted)]">
                    {resolveCourseTitle(lecture.courseId, courses)}
                  </span>
                  {lecture.moduleTitle && (
                    <span className="text-[var(--ink-muted)]">· {lecture.moduleTitle}</span>
                  )}
                </div>
                <h3 className="mt-1.5 font-bold text-[var(--ink-primary)]">{lecture.title}</h3>
                {lecture.duration && (
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{lecture.duration}</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {/^https?:\/\//i.test(lecture.recordingUrl) && (
                  <a
                    href={lecture.recordingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--ink-muted)] hover:text-[var(--accent)]"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(lecture._id)}
                  className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-500 hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AssignmentsAndGradingPanel({
  courses,
  assignments,
  submissions,
  loading,
  onReload,
  onError,
}: {
  courses: CourseOption[];
  assignments: AdminAssignmentRecord[];
  submissions: AdminSubmissionRecord[];
  loading: boolean;
  onReload: () => Promise<void>;
  onError: (msg: string | null) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeScore, setGradeScore] = useState<string>('');
  const [gradeFeedback, setGradeFeedback] = useState<string>('');

  const [form, setForm] = useState({
    courseId: courses[0]?._id ?? '',
    title: '',
    instructions: '',
    type: 'assignment' as AssignmentType,
    maxPoints: 100,
    dueDate: '',
    submissionType: 'any' as SubmissionType,
    attachmentUrl: '',
    published: true,
  });

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    onError(null);
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          courseId: form.courseId || courses[0]?._id,
          dueDate: form.dueDate || undefined,
        }),
      });
      if (!res.ok) {
        onError(await readApiError(res, 'Failed to create assignment'));
        return;
      }
      setShowForm(false);
      setForm({
        courseId: courses[0]?._id ?? '',
        title: '',
        instructions: '',
        type: 'assignment',
        maxPoints: 100,
        dueDate: '',
        submissionType: 'any',
        attachmentUrl: '',
        published: true,
      });
      await onReload();
    } catch {
      onError('Network error while creating assignment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!confirm('Delete this assignment?')) return;
    onError(null);
    try {
      const res = await fetch(`/api/assignments/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        onError(await readApiError(res, 'Failed to delete assignment'));
        return;
      }
      await onReload();
    } catch {
      onError('Network error while deleting assignment.');
    }
  };

  const handleSaveGrade = async (submissionId: string) => {
    onError(null);
    try {
      const res = await fetch(`/api/submissions/${submissionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: gradeScore === '' ? null : Number(gradeScore),
          feedback: gradeFeedback,
          status: 'graded',
        }),
      });
      if (!res.ok) {
        onError(await readApiError(res, 'Failed to publish grade'));
        return;
      }
      setGradingId(null);
      await onReload();
    } catch {
      onError('Network error while publishing grade.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Section 1: Assignments */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--ink-primary)]">Course Assignments</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Post coursework, case studies, labs, and due dates directly to student Canvas To-Do
              lists.
            </p>
          </div>
          <button
            type="button"
            disabled={courses.length === 0}
            onClick={() => {
              setForm((prev) => ({ ...prev, courseId: prev.courseId || courses[0]?._id || '' }));
              setShowForm(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            New Assignment
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-lg font-bold text-[var(--ink-primary)]">
                  Create Course Assignment
                </h3>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setShowForm(false)}
                  className="cursor-pointer rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateAssignment} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Course *</label>
                    <select
                      className={INPUT_CLASS}
                      value={form.courseId}
                      onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                      required
                    >
                      {courses.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Assignment Type</label>
                    <select
                      className={INPUT_CLASS}
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value as AssignmentType })}
                    >
                      {ASSIGNMENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Assignment Title *</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.title}
                    placeholder="Case Study 1: Clinic Triage Workflow Evaluation"
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className={LABEL_CLASS}>Max Points</label>
                    <input
                      type="number"
                      min={0}
                      className={INPUT_CLASS}
                      value={form.maxPoints}
                      onChange={(e) => setForm({ ...form, maxPoints: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Due Date</label>
                    <input
                      type="date"
                      className={INPUT_CLASS}
                      value={form.dueDate}
                      onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Submission Format</label>
                    <select
                      className={INPUT_CLASS}
                      value={form.submissionType}
                      onChange={(e) =>
                        setForm({ ...form, submissionType: e.target.value as SubmissionType })
                      }
                    >
                      {SUBMISSION_TYPES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Instructions &amp; Rubric</label>
                  <textarea
                    rows={4}
                    className={INPUT_CLASS}
                    value={form.instructions}
                    onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Brief / Worksheet URL (optional)</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.attachmentUrl}
                    placeholder="https://..."
                    onChange={(e) => setForm({ ...form, attachmentUrl: e.target.value })}
                  />
                  <div className="mt-2">
                    <AdminMediaUpload
                      label="Or Upload Visual Worksheet / Brief"
                      namespace="academy-assignments"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onUploaded={(url) => setForm((curr) => ({ ...curr, attachmentUrl: url }))}
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  Publish to enrolled students
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Create Assignment'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--ink-secondary)]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="py-8 text-center text-xs text-[var(--ink-muted)]">
            Loading assignments...
          </div>
        ) : assignments.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center text-sm text-[var(--ink-muted)]">
            No assignments created yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {assignments.map((asg) => (
              <div
                key={asg._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 font-semibold capitalize text-[var(--accent)]">
                      {asg.type}
                    </span>
                    <span className="font-medium text-[var(--ink-muted)]">
                      {resolveCourseTitle(asg.courseId, courses)}
                    </span>
                    <span className="text-[var(--ink-muted)]">· {asg.maxPoints} pts</span>
                    {asg.dueDate && (
                      <span className="text-[var(--ink-muted)]">
                        · Due {new Date(asg.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-bold text-[var(--ink-primary)]">{asg.title}</h3>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteAssignment(asg._id)}
                  className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-500 hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Student Submissions & Grading */}
      <div className="space-y-4 border-t border-[var(--border-subtle)] pt-6">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[var(--ink-primary)]">
            Student Submissions &amp; Grading ({submissions.length})
          </h2>
        </div>

        {submissions.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 text-center text-sm text-[var(--ink-muted)]">
            Student submissions from Canvas will appear here for grading and feedback.
          </div>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => {
              const asgTitle =
                typeof sub.assignmentId === 'object' && sub.assignmentId?.title
                  ? sub.assignmentId.title
                  : 'Assignment';
              const maxPts =
                typeof sub.assignmentId === 'object' &&
                typeof sub.assignmentId?.maxPoints === 'number'
                  ? sub.assignmentId.maxPoints
                  : 100;
              const isGrading = gradingId === sub._id;

              return (
                <div
                  key={sub._id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[var(--ink-primary)]">
                          {sub.studentName || sub.clerkUserId}
                        </span>
                        {sub.studentEmail && (
                          <span className="text-[var(--ink-muted)]">({sub.studentEmail})</span>
                        )}
                        <span className="text-[var(--ink-muted)]">
                          · {resolveCourseTitle(sub.courseId, courses)}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-[var(--accent)]">{asgTitle}</h3>
                      {sub.submissionText && (
                        <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[var(--bg-surface)] p-3 text-sm text-[var(--ink-secondary)]">
                          {sub.submissionText}
                        </p>
                      )}
                      {sub.submissionUrl && (
                        <a
                          href={sub.submissionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
                        >
                          <span>Open Submitted Link</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          sub.status === 'graded'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {sub.status === 'graded'
                          ? `Graded: ${sub.score ?? 0} / ${maxPts}`
                          : 'Needs Grading'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (isGrading) {
                            setGradingId(null);
                          } else {
                            setGradingId(sub._id);
                            setGradeScore(sub.score != null ? String(sub.score) : '');
                            setGradeFeedback(sub.feedback || '');
                          }
                        }}
                        className="cursor-pointer rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)]"
                      >
                        {isGrading ? 'Close' : sub.status === 'graded' ? 'Edit Grade' : 'Grade'}
                      </button>
                    </div>
                  </div>

                  {isGrading && (
                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-12">
                      <div className="sm:col-span-3">
                        <label className={LABEL_CLASS}>Score (out of {maxPts})</label>
                        <input
                          type="number"
                          min={0}
                          max={maxPts}
                          className={INPUT_CLASS}
                          value={gradeScore}
                          onChange={(e) => setGradeScore(e.target.value)}
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <label className={LABEL_CLASS}>Faculty Feedback</label>
                        <input
                          className={INPUT_CLASS}
                          value={gradeFeedback}
                          placeholder="Clear, encouraging feedback for the student..."
                          onChange={(e) => setGradeFeedback(e.target.value)}
                        />
                      </div>
                      <div className="flex items-end sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => handleSaveGrade(sub._id)}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Save
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
