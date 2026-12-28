'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, GraduationCap, Play, Search, X } from 'lucide-react';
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
  free: 'Open Access',
  native: 'Native LMS',
  cohort: 'Live Cohort',
  external: 'Partner Checkout',
};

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
  const [selectedTrack, setSelectedTrack] = useState<'all' | AcademyTrack>(initialTrack);
  const [query, setQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState<AcademyVideoItem | null>(null);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (selectedTrack !== 'all' && course.track !== selectedTrack) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.track.toLowerCase().includes(q) ||
        course.level.toLowerCase().includes(q)
      );
    });
  }, [courses, selectedTrack, query]);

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
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>Willfort Academy · 6 Core Tracks</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
            Structured Engineering Courses &amp; Technical Video Library
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            Learn production software development, systems engineering, AI, machine learning, IoT,
            and technology venture building — via open YouTube briefings, live cohorts, or our
            native Student LMS.
          </p>
        </div>

        <Link
          href="/academy/portal"
          className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white no-underline transition-colors hover:bg-[var(--accent-hover)]"
        >
          <span>Open Student LMS Portal</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>

      <section
        aria-label="Academy catalog controls"
        className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
              <span>Structured Courses ({courses.length})</span>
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
              <span>YouTube &amp; Video Library ({videos.length})</span>
            </button>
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
                  ? 'Search tracks, courses, or levels...'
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
              No courses match your selected track or search.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTrack('all');
                setQuery('');
              }}
              className="mt-5 cursor-pointer rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              View All Tracks
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
              const priceLabel =
                course.price === 0 ? 'Free' : `${course.currency} ${course.price.toLocaleString()}`;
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
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                          {course.track}
                        </span>
                        <span className="text-base font-bold text-[var(--ink-primary)]">
                          {course.title}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-[var(--accent-tint)] px-2.5 py-0.5 font-semibold text-[var(--accent)]">
                        {course.track}
                      </span>
                      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-secondary)]">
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
                      <span className="font-mono text-base font-bold text-[var(--ink-primary)]">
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
                          href="/partnerships"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] no-underline hover:text-[var(--accent-hover)]"
                        >
                          <span>Request Cohort</span>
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
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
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
                Videos published via DevOS Pro Academy Ops appear here automatically with inline
                theater playback.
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
                      <span className="font-mono uppercase text-[var(--accent)]">
                        {video.category}
                      </span>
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
