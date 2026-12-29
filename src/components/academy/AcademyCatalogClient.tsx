'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  GraduationCap,
  LogIn,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import VideoPlayer from '@/components/shared/VideoPlayer';
import { ACADEMY_TRACKS, type AcademyTrack, type EnrollmentMode } from '@/lib/domain-constants';

export interface AcademyCourseItem {
  id: string;
  title: string;
  slug: string;
  thumbnail: string;
  description: string;
  track: AcademyTrack;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  instructor: string;
  price: number;
  currency: string;
  enrollmentMode: EnrollmentMode;
  enrollmentStatus: 'open' | 'waitlist' | 'closed';
  lessonCount: number;
  hasSlugPage: boolean;
}

export interface AcademyVideoItem {
  id: string;
  title: string;
  category: string;
  description: string;
  duration: string;
  sourceUrl: string;
  youtubeId: string;
  thumbnailUrl: string;
}

const MODE_LABELS: Record<EnrollmentMode, string> = {
  free: 'Free Open Course',
  native: 'Canvas Self-Paced',
  cohort: 'Instructor Cohort',
  external: 'Partner Program',
};

const PRICING_TIERS = [
  {
    name: 'Open Access',
    price: 'Free',
    cadence: 'Always open',
    summary: 'Start learning immediately with open introductory courses and recorded talks.',
    features: [
      'Free foundational courses & video library',
      'Personal Student Canvas dashboard',
      'Self-paced lesson progress tracking',
    ],
    ctaLabel: 'Create Free Student Account',
    ctaHref: '/sign-up',
    highlighted: false,
  },
  {
    name: 'Certificate Programs',
    price: 'Per Course',
    cadence: 'Transparent tuition',
    summary:
      'Full Canvas course access with Panopto lectures, graded assignments, and credentials.',
    features: [
      'Recorded class lectures & downloadable slides',
      'Practical assignments with faculty grading',
      'Verified Willfort Academy certificate',
    ],
    ctaLabel: 'Explore Paid Courses',
    ctaHref: '#course-catalog',
    highlighted: true,
  },
  {
    name: 'Institutional Cohorts',
    price: 'Custom',
    cadence: 'Teams & universities',
    summary: 'Live faculty-led cohorts and dedicated learning environments for organizations.',
    features: [
      'Live workshops & cohort mentorship',
      'Custom curriculum aligned to your team',
      'Progress reporting & group certificates',
    ],
    ctaLabel: 'Request Institutional Cohort',
    ctaHref: '/partnerships',
    highlighted: false,
  },
] as const;

export default function AcademyCatalogClient({
  courses,
  videos,
  initialTrack = 'all',
}: {
  courses: readonly AcademyCourseItem[];
  videos: readonly AcademyVideoItem[];
  initialTrack?: 'all' | AcademyTrack;
}) {
  const [activeTab, setActiveTab] = useState<'courses' | 'videos'>('courses');
  const [pricingFilter, setPricingFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [selectedTrack, setSelectedTrack] = useState<'all' | AcademyTrack>(initialTrack);
  const [query, setQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState<AcademyVideoItem | null>(null);

  const freeCount = useMemo(() => courses.filter((c) => c.price === 0).length, [courses]);
  const paidCount = useMemo(() => courses.filter((c) => c.price > 0).length, [courses]);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (pricingFilter === 'free' && course.price > 0) return false;
      if (pricingFilter === 'paid' && course.price === 0) return false;
      if (selectedTrack !== 'all' && course.track !== selectedTrack) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.track.toLowerCase().includes(q) ||
        course.level.toLowerCase().includes(q)
      );
    });
  }, [courses, pricingFilter, selectedTrack, query]);

  const filteredVideos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((video) => {
      if (!q) return true;
      return (
        video.title.toLowerCase().includes(q) ||
        video.description.toLowerCase().includes(q) ||
        video.category.toLowerCase().includes(q)
      );
    });
  }, [videos, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6">
      {/* Institutional Hero */}
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>Willfort Academy</span>
          </p>
          <h1 className="mt-3 text-3xl leading-[1.1] font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
            Free Courses, Clear Tuition &amp; Your Personal Learning Canvas
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            Start with open courses at no cost, enroll in certificate programs with transparent
            pricing, and sign in to your institutional Canvas dashboard for recorded lectures,
            assignments, and faculty feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/sign-in"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Student Sign In</span>
          </Link>
          <Link
            href="/academy/portal"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-[var(--accent-hover)]"
          >
            <span>Open Canvas Dashboard</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Transparent Course Pricing Overview */}
      <section aria-label="Academy tuition and access options" className="mt-12">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col rounded-3xl border p-6 transition-all ${
                tier.highlighted
                  ? 'border-[var(--accent)] bg-[var(--bg-elevated)] shadow-md'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[var(--ink-primary)]">{tier.name}</h2>
                {tier.highlighted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Popular
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                  {tier.price}
                </span>
                <span className="text-xs text-[var(--ink-muted)]">{tier.cadence}</span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {tier.summary}
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-[var(--ink-secondary)]">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
                {tier.ctaHref === '#course-catalog' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('courses');
                      setPricingFilter('paid');
                      document
                        .getElementById('course-catalog')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    href={tier.ctaHref}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Catalog Filter Bar */}
      <section
        id="course-catalog"
        aria-label="Academy catalog controls"
        className="mt-12 scroll-mt-24 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Academy content sections"
              className="inline-flex w-fit rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'courses'}
                onClick={() => setActiveTab('courses')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  activeTab === 'courses'
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Courses ({courses.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'videos'}
                onClick={() => setActiveTab('videos')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  activeTab === 'videos'
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Free Video Library ({videos.length})</span>
              </button>
            </div>

            {activeTab === 'courses' && (
              <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
                {(
                  [
                    { key: 'all', label: `All (${courses.length})` },
                    { key: 'free', label: `Free (${freeCount})` },
                    { key: 'paid', label: `Paid & Cohorts (${paidCount})` },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setPricingFilter(item.key)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      pricingFilter === item.key
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                activeTab === 'courses'
                  ? 'Search courses, subjects, or levels...'
                  : 'Search videos or topics...'
              }
              aria-label="Search Willfort Academy"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        {activeTab === 'courses' && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={() => setSelectedTrack('all')}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedTrack === 'all'
                  ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                  : 'border-[var(--border-subtle)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              All 6 Tracks
            </button>
            {ACADEMY_TRACKS.map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedTrack === track
                    ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                    : 'border-[var(--border-subtle)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {track}
              </button>
            ))}
          </div>
        )}
      </section>

      {activeTab === 'courses' ? (
        filteredCourses.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center">
            <p className="text-base font-semibold text-[var(--ink-primary)]">
              No courses match your selected filter or search.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTrack('all');
                setPricingFilter('all');
                setQuery('');
              }}
              className="mt-5 cursor-pointer rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              Show All Courses
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
              const isFree = course.price === 0;
              const priceLabel = isFree
                ? 'Free'
                : `${course.currency} ${course.price.toLocaleString()}`;
              return (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    {course.thumbnail ? (
                      <Image
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[var(--accent-tint)] via-[var(--bg-surface)] to-[var(--accent-secondary-tint)] p-6">
                        <span className="text-xs font-semibold text-[var(--accent)]">
                          {course.track}
                        </span>
                        <span className="text-base font-bold text-[var(--ink-primary)]">
                          {course.title}
                        </span>
                      </div>
                    )}
                    <span
                      className={`absolute top-3.5 right-3.5 rounded-full px-3 py-1 text-xs font-semibold shadow-xs ${
                        isFree
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--bg-elevated)]/95 text-[var(--ink-primary)] backdrop-blur-xs'
                      }`}
                    >
                      {priceLabel}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
                        {course.track}
                      </span>
                      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-medium text-[var(--ink-secondary)]">
                        {MODE_LABELS[course.enrollmentMode]}
                      </span>
                    </div>

                    <h2 className="mt-4 text-xl font-bold tracking-tight text-[var(--ink-primary)]">
                      {course.hasSlugPage ? (
                        <Link
                          href={`/academy/${course.slug}`}
                          className="no-underline transition-colors group-hover:text-[var(--accent)]"
                        >
                          {course.title}
                        </Link>
                      ) : (
                        course.title
                      )}
                    </h2>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {course.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--ink-muted)]">
                      <span>{course.level}</span>
                      {course.duration && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {course.duration}
                          </span>
                        </>
                      )}
                      {course.lessonCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{course.lessonCount} lessons</span>
                        </>
                      )}
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-[var(--border-subtle)] pt-5">
                      <span className="text-base font-bold text-[var(--ink-primary)]">
                        {priceLabel}
                      </span>

                      {course.hasSlugPage ? (
                        <Link
                          href={`/academy/${course.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] no-underline hover:text-[var(--accent-hover)]"
                        >
                          <span>View Syllabus</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      ) : (
                        <Link
                          href="/sign-in"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] no-underline hover:text-[var(--accent-hover)]"
                        >
                          <span>Enroll via Canvas</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : (
        <div className="mt-10 space-y-8">
          {activeVideo && (
            <section
              aria-label="Video theater player"
              className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-md"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
                <div>
                  <p className="text-xs font-semibold text-[var(--accent)]">
                    Now Playing · {activeVideo.category}
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-[var(--ink-primary)]">
                    {activeVideo.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video player"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <VideoPlayer
                title={activeVideo.title}
                sourceUrl={activeVideo.sourceUrl}
                youtubeId={activeVideo.youtubeId}
                thumbnailUrl={activeVideo.thumbnailUrl}
              />
              {activeVideo.description && (
                <p className="p-6 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {activeVideo.description}
                </p>
              )}
            </section>
          )}

          {filteredVideos.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-12 text-center">
              <p className="text-base font-semibold text-[var(--ink-primary)]">
                No videos published yet in this filter.
              </p>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                Open talks and recorded sessions published by Willfort Academy faculty appear here
                automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredVideos.map((video) => (
                <article
                  key={video.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60"
                >
                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    className="relative aspect-[16/9] w-full cursor-pointer overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left"
                  >
                    {video.thumbnailUrl ? (
                      <Image
                        src={video.thumbnailUrl}
                        alt={video.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--accent-tint)] to-[var(--bg-surface)]" />
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/25 transition-colors group-hover:bg-slate-950/40">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg">
                        <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                      </span>
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                      <span className="font-semibold text-[var(--accent)]">{video.category}</span>
                      {video.duration && <span>{video.duration}</span>}
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-[var(--ink-primary)]">
                      {video.title}
                    </h3>
                    {video.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-secondary)]">
                        {video.description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
