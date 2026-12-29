'use client';

import { useState, useEffect, useCallback } from 'react';
import { Award, BookOpen, ClipboardCheck, Plus, Trash2, Users, Video, X } from 'lucide-react';
import {
  AssignmentsAndGradingPanel,
  PanoptoLecturesPanel,
  type AdminAssignmentRecord,
  type AdminLectureRecord,
  type AdminSubmissionRecord,
} from '@/components/admin/AcademyOperationsPanels';
import AdminMediaUpload from '@/components/admin/AdminMediaUpload';
import { parseApiJson, readApiError } from '@/lib/admin-client';
import {
  ACADEMY_TRACKS,
  ENROLLMENT_MODES,
  type AcademyTrack,
  type EnrollmentMode,
} from '@/lib/domain-constants';

interface CourseLesson {
  id: string;
  title: string;
  videoUrl: string;
  content: string;
  duration: string;
  isPreview: boolean;
}

interface CourseModule {
  title: string;
  lessons: CourseLesson[];
}

interface Course {
  _id: string;
  title: string;
  slug: string;
  thumbnail: string;
  bannerImage: string;
  price: number;
  currency?: string;
  link: string;
  instructor: string;
  category: string;
  track?: AcademyTrack;
  enrollmentMode?: EnrollmentMode;
  introVideoUrl: string;
  enrollmentStatus: 'open' | 'waitlist' | 'closed';
  curriculum: string[];
  lessons: string[];
  modules?: CourseModule[];
  outcomes?: string[];
  techStack: string[];
  description: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  published: boolean;
  tags: string[];
}

interface EnrollmentRow {
  _id: string;
  clerkUserId: string;
  status: string;
  progressPercent: number;
  completedLessonIds: string[];
  certificateId?: string;
  createdAt?: string;
  courseId?: { _id?: string; title?: string; slug?: string; track?: string } | string;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--accent)]';
const LABEL_CLASS =
  'mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]';

const emptyForm = () => ({
  title: '',
  slug: '',
  thumbnail: '',
  bannerImage: '',
  price: 0,
  currency: 'USD',
  link: '',
  instructor: 'Francis Amoako',
  category: 'Development',
  track: 'Software Development' as AcademyTrack,
  enrollmentMode: 'native' as EnrollmentMode,
  introVideoUrl: '',
  enrollmentStatus: 'open' as 'open' | 'waitlist' | 'closed',
  curriculum: '',
  lessons: '',
  outcomes: '',
  techStack: '',
  description: '',
  duration: '',
  level: 'Beginner' as 'Beginner' | 'Intermediate' | 'Advanced',
  published: false,
  tags: '',
  modules: [] as CourseModule[],
});

const autoSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export default function CoursesManager() {
  const [activeTab, setActiveTab] = useState<'courses' | 'lectures' | 'assignments' | 'learners'>(
    'courses',
  );
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [lectures, setLectures] = useState<AdminLectureRecord[]>([]);
  const [assignments, setAssignments] = useState<AdminAssignmentRecord[]>([]);
  const [submissions, setSubmissions] = useState<AdminSubmissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingLearners, setLoadingLearners] = useState(false);
  const [loadingOps, setLoadingOps] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [enrollCourseId, setEnrollCourseId] = useState('');
  const [enrollUserId, setEnrollUserId] = useState('');
  const [enrollingStudent, setEnrollingStudent] = useState(false);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/courses');
      const data = await parseApiJson<Course[]>(res, 'Failed to load courses');
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEnrollments = useCallback(async () => {
    setLoadingLearners(true);
    setError(null);
    try {
      const res = await fetch('/api/enrollments?scope=all');
      const data = await parseApiJson<EnrollmentRow[]>(res, 'Failed to load learner roster');
      setEnrollments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load learner roster');
    } finally {
      setLoadingLearners(false);
    }
  }, []);

  const fetchAcademyOps = useCallback(async () => {
    setLoadingOps(true);
    setError(null);
    try {
      const [lecRes, asgRes, subRes] = await Promise.all([
        fetch('/api/lectures'),
        fetch('/api/assignments'),
        fetch('/api/submissions?scope=all'),
      ]);
      const [lecData, asgData, subData] = await Promise.all([
        parseApiJson<AdminLectureRecord[]>(lecRes, 'Failed to load lectures'),
        parseApiJson<AdminAssignmentRecord[]>(asgRes, 'Failed to load assignments'),
        parseApiJson<AdminSubmissionRecord[]>(subRes, 'Failed to load submissions'),
      ]);
      setLectures(Array.isArray(lecData) ? lecData : []);
      setAssignments(Array.isArray(asgData) ? asgData : []);
      setSubmissions(Array.isArray(subData) ? subData : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Academy operations data');
    } finally {
      setLoadingOps(false);
    }
  }, []);

  const handleManualEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCourseId = enrollCourseId || courses[0]?._id;
    if (!targetCourseId || !enrollUserId.trim()) return;
    setEnrollingStudent(true);
    setError(null);
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: targetCourseId,
          clerkUserId: enrollUserId.trim(),
          paymentRef: 'admin-enrolled',
        }),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to enroll student'));
        return;
      }
      setEnrollUserId('');
      await fetchEnrollments();
    } catch {
      setError('Network error while enrolling student.');
    } finally {
      setEnrollingStudent(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchCourses();
    };
    void load();
  }, [fetchCourses]);

  useEffect(() => {
    if (activeTab === 'learners') {
      const loadLearners = async () => {
        await fetchEnrollments();
      };
      void loadLearners();
    } else if (activeTab === 'lectures' || activeTab === 'assignments') {
      const loadOps = async () => {
        await fetchAcademyOps();
      };
      void loadOps();
    }
  }, [activeTab, fetchEnrollments, fetchAcademyOps]);

  const addModule = () => {
    setForm((current) => ({
      ...current,
      modules: [
        ...current.modules,
        {
          title: `Module ${current.modules.length + 1}`,
          lessons: [
            {
              id: `m${current.modules.length + 1}-l1`,
              title: 'Introduction Lesson',
              videoUrl: '',
              content: '',
              duration: '10 min',
              isPreview: current.modules.length === 0,
            },
          ],
        },
      ],
    }));
  };

  const removeModule = (modIndex: number) => {
    setForm((current) => ({
      ...current,
      modules: current.modules.filter((_, idx) => idx !== modIndex),
    }));
  };

  const addLesson = (modIndex: number) => {
    setForm((current) => ({
      ...current,
      modules: current.modules.map((mod, idx) =>
        idx !== modIndex
          ? mod
          : {
              ...mod,
              lessons: [
                ...mod.lessons,
                {
                  id: `m${modIndex + 1}-l${mod.lessons.length + 1}-${Date.now().toString().slice(-4)}`,
                  title: `Lesson ${mod.lessons.length + 1}`,
                  videoUrl: '',
                  content: '',
                  duration: '12 min',
                  isPreview: false,
                },
              ],
            },
      ),
    }));
  };

  const updateModuleTitle = (modIndex: number, title: string) => {
    setForm((current) => ({
      ...current,
      modules: current.modules.map((mod, idx) => (idx === modIndex ? { ...mod, title } : mod)),
    }));
  };

  const updateLesson = (modIndex: number, lessonIndex: number, patch: Partial<CourseLesson>) => {
    setForm((current) => ({
      ...current,
      modules: current.modules.map((mod, mIdx) =>
        mIdx !== modIndex
          ? mod
          : {
              ...mod,
              lessons: mod.lessons.map((lesson, lIdx) =>
                lIdx === lessonIndex ? { ...lesson, ...patch } : lesson,
              ),
            },
      ),
    }));
  };

  const removeLesson = (modIndex: number, lessonIndex: number) => {
    setForm((current) => ({
      ...current,
      modules: current.modules.map((mod, mIdx) =>
        mIdx !== modIndex
          ? mod
          : { ...mod, lessons: mod.lessons.filter((_, lIdx) => lIdx !== lessonIndex) },
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title.trim(),
      slug: (form.slug || autoSlug(form.title)).trim(),
      thumbnail: form.thumbnail.trim(),
      bannerImage: form.bannerImage.trim(),
      price: form.price,
      currency: form.currency,
      link: form.link.trim(),
      instructor: form.instructor.trim(),
      category: form.category.trim(),
      track: form.track,
      enrollmentMode: form.enrollmentMode,
      introVideoUrl: form.introVideoUrl.trim(),
      enrollmentStatus: form.enrollmentStatus,
      techStack: form.techStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      curriculum: form.curriculum
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
      lessons: form.lessons
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
      outcomes: form.outcomes
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
      modules: form.modules
        .filter((m) => m.title.trim().length > 0)
        .map((m, mIdx) => ({
          title: m.title.trim(),
          lessons: m.lessons
            .filter((l) => l.title.trim().length > 0)
            .map((l, lIdx) => ({
              id: l.id.trim() || `m${mIdx + 1}-l${lIdx + 1}`,
              title: l.title.trim(),
              videoUrl: l.videoUrl.trim(),
              content: l.content,
              duration: l.duration.trim(),
              isPreview: Boolean(l.isPreview),
            })),
        })),
      description: form.description.trim(),
      duration: form.duration.trim(),
      level: form.level,
      published: form.published,
    };

    try {
      const method = editing ? 'PUT' : 'POST';
      const url = editing ? `/api/courses/${editing._id}` : '/api/courses';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to save course'));
        return;
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm());
      await fetchCourses();
    } catch {
      setError('Network error while saving course.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this Academy course?')) return;
    setError(null);
    try {
      const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        setError(await readApiError(res, 'Failed to delete course'));
        return;
      }
      await fetchCourses();
    } catch {
      setError('Network error while deleting course.');
    }
  };

  const handleEdit = (course: Course) => {
    setEditing(course);
    setError(null);
    setForm({
      title: course.title,
      slug: course.slug || '',
      thumbnail: course.thumbnail || '',
      bannerImage: course.bannerImage || '',
      price: course.price ?? 0,
      currency: course.currency || 'USD',
      link: course.link || '',
      instructor: course.instructor || 'Francis Amoako',
      category: course.category || 'Development',
      track: course.track || 'Software Development',
      enrollmentMode: course.enrollmentMode || 'native',
      introVideoUrl: course.introVideoUrl || '',
      enrollmentStatus: course.enrollmentStatus || 'open',
      curriculum: (course.curriculum || []).join('\n'),
      lessons: (course.lessons || []).join('\n'),
      outcomes: (course.outcomes || []).join('\n'),
      techStack: (course.techStack || []).join(', '),
      description: course.description || '',
      duration: course.duration || '',
      level: course.level || 'Beginner',
      published: course.published,
      tags: (course.tags || []).join(', '),
      modules: course.modules || [],
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6 p-6 lg:p-8">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </div>
      )}

      {/* Tabs + Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('courses')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'courses'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Courses &amp; Pricing ({courses.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lectures')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'lectures'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Video className="h-3.5 w-3.5" />
            Panopto &amp; Lectures ({lectures.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assignments')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'assignments'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Assignments &amp; Grading ({assignments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('learners')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'learners'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Students ({enrollments.length})
          </button>
        </div>

        {activeTab === 'courses' && (
          <button
            type="button"
            onClick={() => {
              setForm(emptyForm());
              setEditing(null);
              setError(null);
              setShowForm(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            <Plus className="h-4 w-4" />
            Add Course
          </button>
        )}
      </div>

      {/* Course Editor Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                {editing ? 'Edit Academy Course' : 'New Academy Course'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowForm(false)}
                className="cursor-pointer rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Title *</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.title}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        title: e.target.value,
                        slug: editing ? form.slug : autoSlug(e.target.value),
                      })
                    }
                    required
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Slug</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.slug}
                    placeholder="applied-ai-systems"
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Willfort Track</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.track}
                    onChange={(e) => setForm({ ...form, track: e.target.value as AcademyTrack })}
                  >
                    {ACADEMY_TRACKS.map((track) => (
                      <option key={track} value={track}>
                        {track}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Enrollment Mode</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.enrollmentMode}
                    onChange={(e) =>
                      setForm({ ...form, enrollmentMode: e.target.value as EnrollmentMode })
                    }
                  >
                    {ENROLLMENT_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Enrollment Status</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.enrollmentStatus}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        enrollmentStatus: e.target.value as 'open' | 'waitlist' | 'closed',
                      })
                    }
                  >
                    <option value="open">Open</option>
                    <option value="waitlist">Waitlist</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className={LABEL_CLASS}>Price</label>
                  <input
                    type="number"
                    min={0}
                    className={INPUT_CLASS}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Currency</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.currency}
                    onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  >
                    {['USD', 'GHS', 'EUR', 'GBP'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Duration</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.duration}
                    placeholder="8 weeks"
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Level</label>
                  <select
                    className={INPUT_CLASS}
                    value={form.level}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        level: e.target.value as 'Beginner' | 'Intermediate' | 'Advanced',
                      })
                    }
                  >
                    {(['Beginner', 'Intermediate', 'Advanced'] as const).map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Instructor</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.instructor}
                    onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>External Checkout Link (optional)</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.link}
                    placeholder="https://..."
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Thumbnail URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.thumbnail}
                    placeholder="https://..."
                    onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                  />
                  <div className="mt-2">
                    <AdminMediaUpload
                      label="Upload Thumbnail"
                      namespace="courses"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onUploaded={(url) => setForm((current) => ({ ...current, thumbnail: url }))}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Intro Preview Video URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.introVideoUrl}
                    placeholder="YouTube, Vimeo, or MP4 URL"
                    onChange={(e) => setForm({ ...form, introVideoUrl: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Description</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[84px] resize-y`}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Learning Outcomes (one per line)</label>
                <textarea
                  className={`${INPUT_CLASS} min-h-[76px] resize-y`}
                  value={form.outcomes}
                  placeholder="Architect production inference pipelines&#10;Deploy containerized microservices"
                  onChange={(e) => setForm({ ...form, outcomes: e.target.value })}
                />
              </div>

              {/* Structured LMS Modules Builder */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <div className="font-mono text-[10px] font-semibold tracking-wider text-[var(--accent)] uppercase">
                      Native Student LMS Syllabus
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Structured modules and lessons rendered inside /academy/portal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addModule}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Module
                  </button>
                </div>

                {form.modules.length === 0 ? (
                  <p className="font-mono text-xs text-[var(--ink-muted)]">
                    No structured modules yet. Add a module to enable native lesson tracking.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {form.modules.map((mod, mIdx) => (
                      <div
                        key={mIdx}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                      >
                        <div className="mb-3 flex items-center gap-2">
                          <input
                            className={`${INPUT_CLASS} font-semibold`}
                            value={mod.title}
                            placeholder={`Module ${mIdx + 1} title`}
                            onChange={(e) => updateModuleTitle(mIdx, e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => addLesson(mIdx)}
                            className="shrink-0 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-semibold text-[var(--accent)]"
                          >
                            + Lesson
                          </button>
                          <button
                            type="button"
                            aria-label="Remove module"
                            onClick={() => removeModule(mIdx)}
                            className="cursor-pointer rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {mod.lessons.map((lesson, lIdx) => (
                            <div
                              key={lesson.id || lIdx}
                              className="grid grid-cols-1 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 sm:grid-cols-12"
                            >
                              <input
                                className={`${INPUT_CLASS} sm:col-span-4`}
                                value={lesson.title}
                                placeholder="Lesson title"
                                onChange={(e) =>
                                  updateLesson(mIdx, lIdx, { title: e.target.value })
                                }
                              />
                              <input
                                className={`${INPUT_CLASS} sm:col-span-4`}
                                value={lesson.videoUrl}
                                placeholder="Video URL (YouTube/MP4)"
                                onChange={(e) =>
                                  updateLesson(mIdx, lIdx, { videoUrl: e.target.value })
                                }
                              />
                              <input
                                className={`${INPUT_CLASS} sm:col-span-2`}
                                value={lesson.duration}
                                placeholder="15 min"
                                onChange={(e) =>
                                  updateLesson(mIdx, lIdx, { duration: e.target.value })
                                }
                              />
                              <div className="flex items-center justify-between gap-2 sm:col-span-2">
                                <label className="flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                                  <input
                                    type="checkbox"
                                    checked={lesson.isPreview}
                                    onChange={(e) =>
                                      updateLesson(mIdx, lIdx, { isPreview: e.target.checked })
                                    }
                                  />
                                  Free
                                </label>
                                <button
                                  type="button"
                                  aria-label="Remove lesson"
                                  onClick={() => removeLesson(mIdx, lIdx)}
                                  className="cursor-pointer text-[var(--ink-muted)] hover:text-red-500"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Tech Stack (comma separated)</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.techStack}
                    placeholder="Python, PyTorch, Next.js"
                    onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Tags (comma separated)</label>
                  <input
                    className={INPUT_CLASS}
                    value={form.tags}
                    placeholder="ai, systems, cohort"
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published in Willfort Academy catalog
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editing ? 'Update Course' : 'Create Course'}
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

      {/* Courses Tab */}
      {activeTab === 'courses' ? (
        loading ? (
          <div className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
            Loading courses...
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center font-mono text-xs text-[var(--ink-muted)]">
            No courses yet. Click &ldquo;Add Course&rdquo; to publish to Willfort Academy.
          </div>
        ) : (
          <div className="space-y-3">
            {courses.map((course) => (
              <div
                key={course._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 transition-colors hover:border-[var(--border-green)]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[var(--accent-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)] uppercase">
                      {course.track || course.category}
                    </span>
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] uppercase">
                      {course.enrollmentMode || 'native'}
                    </span>
                    <h3 className="text-base font-bold text-[var(--ink-primary)]">
                      {course.title}
                    </h3>
                    <span className="font-mono text-xs font-bold text-[var(--accent)]">
                      {course.price === 0 ? 'FREE' : `${course.currency || 'USD'} ${course.price}`}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[var(--ink-muted)]">
                    {course.level} &middot; {course.duration || 'Self-paced'} &middot;{' '}
                    {course.modules?.length
                      ? `${course.modules.length} structured modules`
                      : `${course.curriculum?.length || 0} syllabus items`}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                      course.published
                        ? 'border-[var(--border-green)] bg-[var(--accent-tint)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {course.published ? 'Live' : 'Draft'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleEdit(course)}
                    className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(course._id)}
                    className="cursor-pointer rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/20"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : activeTab === 'lectures' ? (
        <PanoptoLecturesPanel
          courses={courses.map((c) => ({ _id: c._id, title: c.title }))}
          lectures={lectures}
          loading={loadingOps}
          onReload={fetchAcademyOps}
          onError={setError}
        />
      ) : activeTab === 'assignments' ? (
        <AssignmentsAndGradingPanel
          courses={courses.map((c) => ({ _id: c._id, title: c.title }))}
          assignments={assignments}
          submissions={submissions}
          loading={loadingOps}
          onReload={fetchAcademyOps}
          onError={setError}
        />
      ) : loadingLearners ? (
        <div className="py-12 text-center font-mono text-xs text-[var(--ink-muted)]">
          Loading enrolled learners...
        </div>
      ) : (
        <div className="space-y-5">
          {courses.length > 0 && (
            <form
              onSubmit={handleManualEnroll}
              className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-12"
            >
              <select
                aria-label="Course to enroll student into"
                className={`${INPUT_CLASS} sm:col-span-5`}
                value={enrollCourseId || courses[0]?._id || ''}
                onChange={(e) => setEnrollCourseId(e.target.value)}
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                className={`${INPUT_CLASS} sm:col-span-4`}
                placeholder="Student Clerk User ID (user_...)"
                value={enrollUserId}
                onChange={(e) => setEnrollUserId(e.target.value)}
                required
              />
              <button
                type="submit"
                disabled={enrollingStudent}
                className="cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-50 sm:col-span-3"
              >
                {enrollingStudent ? 'Enrolling...' : '+ Enroll Student'}
              </button>
            </form>
          )}
          {enrollments.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center font-mono text-xs text-[var(--ink-muted)]">
              No learner enrollments yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono text-[10px] tracking-wider text-[var(--ink-muted)] uppercase">
                  <tr>
                    <th className="px-4 py-3">Learner ID</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Progress</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Certificate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {enrollments.map((row) => {
                    const courseTitle =
                      typeof row.courseId === 'object' && row.courseId?.title
                        ? row.courseId.title
                        : String(row.courseId || 'Unknown course');
                    return (
                      <tr key={row._id}>
                        <td className="px-4 py-3 font-mono text-xs text-[var(--ink-secondary)]">
                          {row.clerkUserId}
                        </td>
                        <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">
                          {courseTitle}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                              <div
                                className="h-full bg-[var(--accent)]"
                                style={{ width: `${row.progressPercent}%` }}
                              />
                            </div>
                            <span className="font-mono text-xs text-[var(--ink-muted)]">
                              {row.progressPercent}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-[var(--accent-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)] uppercase">
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[var(--ink-muted)]">
                          {row.certificateId ? (
                            <span className="inline-flex items-center gap-1 text-emerald-500">
                              <Award className="h-3.5 w-3.5" />
                              {row.certificateId}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
