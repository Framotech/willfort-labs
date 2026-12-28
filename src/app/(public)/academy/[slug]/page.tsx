import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, PlayCircle } from 'lucide-react';
import CourseEnrollButton from '@/components/academy/CourseEnrollButton';
import VideoPlayer from '@/components/shared/VideoPlayer';
import { normalizeCourseModules } from '@/lib/academy';
import connectDB from '@/lib/db';
import { ENROLLMENT_MODES, type EnrollmentMode } from '@/lib/domain-constants';
import { getAuthContext } from '@/lib/rbac';
import { sanitizeExternalHref } from '@/lib/schemas';
import Course, { type ICourseModule } from '@/models/Course';
import Enrollment from '@/models/Enrollment';

interface CourseDetailView {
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
  track?: string;
  enrollmentMode?: string;
  introVideoUrl: string;
  enrollmentStatus: 'open' | 'waitlist' | 'closed';
  curriculum: string[];
  lessons: string[];
  modules?: ICourseModule[];
  outcomes?: string[];
  techStack: string[];
  description: string;
  duration: string;
  level: string;
  tags: string[];
}

async function getCourse(slug: string): Promise<CourseDetailView | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    await connectDB();
    const course = await Course.findOne({ slug, published: true }).lean<CourseDetailView | null>();
    return course ? (JSON.parse(JSON.stringify(course)) as CourseDetailView) : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) return { title: 'Course Not Found' };
  return {
    title: course.title,
    description: course.description,
  };
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourse(slug);

  if (!course) notFound();

  const authCtx = await getAuthContext();
  let alreadyEnrolled = false;
  if (authCtx) {
    const existing = await Enrollment.findOne({
      clerkUserId: authCtx.userId,
      courseId: course._id,
    })
      .select('_id')
      .lean();
    alreadyEnrolled = Boolean(existing);
  }

  const safeEnrollLink = sanitizeExternalHref(course.link);
  const enrollmentMode: EnrollmentMode = (ENROLLMENT_MODES as readonly string[]).includes(
    course.enrollmentMode ?? '',
  )
    ? (course.enrollmentMode as EnrollmentMode)
    : safeEnrollLink
      ? 'external'
      : 'free';

  const priceLabel =
    course.price === 0
      ? 'Free'
      : `${course.currency || 'USD'} ${Number(course.price).toLocaleString()}`;
  const modules = normalizeCourseModules(course);
  const outcomes = Array.isArray(course.outcomes) ? course.outcomes : [];
  const techStack = Array.isArray(course.techStack) ? course.techStack : [];
  const heroImage = course.bannerImage || course.thumbnail;

  return (
    <article className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6">
      <Link
        href="/academy"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Willfort Academy</span>
      </Link>

      <header className="mt-6 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-sm">
        {heroImage && (
          <div className="relative aspect-[21/9] w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <Image
              src={heroImage}
              alt={course.title}
              fill
              sizes="(max-width: 1152px) 100vw, 1152px"
              priority
              className="object-cover"
            />
          </div>
        )}

        <div className="p-7 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[var(--accent-tint)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              {course.track || course.category || 'Willfort Academy'}
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] uppercase text-[var(--ink-secondary)]">
              {course.level || 'Beginner'}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
            {course.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
            {course.description}
          </p>
        </div>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {course.introVideoUrl && (
            <section className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <VideoPlayer title={`${course.title} preview`} sourceUrl={course.introVideoUrl} />
            </section>
          )}

          {outcomes.length > 0 && (
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7">
              <h2 className="text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                What You Will Build &amp; Master
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-7">
            <h2 className="text-lg font-bold tracking-tight text-[var(--ink-primary)]">
              Course Syllabus
            </h2>

            {modules.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--ink-secondary)]">
                Detailed module syllabus is available inside the Student LMS upon enrollment.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {modules.map((mod, modIndex) => (
                  <div
                    key={`${mod.title}-${modIndex}`}
                    className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
                      <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                        {String(modIndex + 1).padStart(2, '0')} · {mod.title}
                      </h3>
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        {mod.lessons.length} lessons
                      </span>
                    </div>
                    <ul className="divide-y divide-[var(--border-subtle)]">
                      {mod.lessons.map((lesson, lessonIndex) => (
                        <li
                          key={lesson.id}
                          className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                        >
                          <div className="flex items-center gap-3 text-[var(--ink-secondary)]">
                            <PlayCircle
                              className="h-4 w-4 shrink-0 text-[var(--accent)]"
                              aria-hidden="true"
                            />
                            <span>
                              {lessonIndex + 1}. {lesson.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                            {lesson.isPreview && (
                              <span className="rounded-full bg-[var(--accent-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]">
                                Preview
                              </span>
                            )}
                            {lesson.duration && <span>{lesson.duration}</span>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-xs">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Tuition &amp; Access
            </p>
            <div className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink-primary)]">
              {priceLabel}
            </div>

            <dl className="mt-5 divide-y divide-[var(--border-subtle)] text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-[var(--ink-muted)]">Instructor</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  {course.instructor || 'Willfort Academy Faculty'}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[var(--ink-muted)]">Duration</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  {course.duration || 'Self-paced'}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[var(--ink-muted)]">Level</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  {course.level || 'Beginner'}
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-[var(--ink-muted)]">Mode</dt>
                <dd className="font-mono text-xs uppercase text-[var(--accent)]">
                  {enrollmentMode}
                </dd>
              </div>
            </dl>

            <CourseEnrollButton
              courseId={course._id}
              slug={course.slug}
              enrollmentMode={enrollmentMode}
              enrollmentStatus={course.enrollmentStatus || 'open'}
              externalLink={safeEnrollLink}
              alreadyEnrolled={alreadyEnrolled}
            />

            {techStack.length > 0 && (
              <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Tools &amp; Stack
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {techStack.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
