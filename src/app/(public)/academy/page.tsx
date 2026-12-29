import type { Metadata } from 'next';
import AcademyCatalogClient, {
  type AcademyCourseItem,
  type AcademyVideoItem,
} from '@/components/academy/AcademyCatalogClient';
import { flattenLessonIds, normalizeCourseModules } from '@/lib/academy';
import connectDB from '@/lib/db';
import {
  ACADEMY_TRACKS,
  ENROLLMENT_MODES,
  type AcademyTrack,
  type EnrollmentMode,
} from '@/lib/domain-constants';
import { resolveVideoThumbnail } from '@/lib/video';
import Course, { type ICourseModule } from '@/models/Course';
import Video from '@/models/Video';

export const metadata: Metadata = {
  title: 'Willfort Academy',
  description:
    'Six structured engineering & enterprise tracks (Software Development, Engineering, AI, ML & Data Science, IoT, Technology Enterprises) plus YouTube video library and native Student LMS.',
};

interface RawCourseRecord {
  _id: unknown;
  title?: string;
  slug?: string;
  thumbnail?: string;
  description?: string;
  track?: string;
  category?: string;
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
  duration?: string;
  instructor?: string;
  price?: number;
  currency?: string;
  enrollmentMode?: string;
  enrollmentStatus?: 'open' | 'waitlist' | 'closed';
  modules?: ICourseModule[];
  lessons?: string[];
  curriculum?: string[];
  introVideoUrl?: string;
}

interface RawVideoRecord {
  _id: unknown;
  title?: string;
  category?: string;
  description?: string;
  duration?: string;
  sourceUrl?: string;
  youtubeId?: string;
  thumbnailUrl?: string;
}

const FALLBACK_COURSES: readonly AcademyCourseItem[] = [
  {
    id: 'track-software-dev',
    title: 'Production Full-Stack TypeScript & Next.js Architecture',
    slug: 'production-fullstack-nextjs',
    thumbnail: '',
    description:
      'Design, secure, test, and ship production web platforms with Next.js App Router, Zod contracts, RBAC, and automated CI/CD.',
    track: 'Software Development',
    level: 'Intermediate',
    duration: '8 Weeks',
    instructor: 'Willfort Academy Faculty',
    price: 0,
    currency: 'USD',
    enrollmentMode: 'native',
    enrollmentStatus: 'open',
    lessonCount: 16,
    hasSlugPage: false,
  },
  {
    id: 'track-engineering',
    title: 'Cloud Systems, Containers & Zero-Downtime DevOps',
    slug: 'cloud-systems-devops',
    thumbnail: '',
    description:
      'Master Docker, Linux hardening, reverse proxies, automated testing gates, observability, and disaster-recovery drills.',
    track: 'Engineering',
    level: 'Intermediate',
    duration: '6 Weeks',
    instructor: 'Willfort Academy Faculty',
    price: 0,
    currency: 'USD',
    enrollmentMode: 'cohort',
    enrollmentStatus: 'open',
    lessonCount: 12,
    hasSlugPage: false,
  },
  {
    id: 'track-ai',
    title: 'Applied AI Engineering & Evaluation Harnesses',
    slug: 'applied-ai-engineering',
    thumbnail: '',
    description:
      'Build trustworthy AI workflows, retrieval systems, structured outputs, safety guardrails, and domain-grounded evaluations.',
    track: 'Artificial Intelligence',
    level: 'Intermediate',
    duration: '6 Weeks',
    instructor: 'Willfort Academy Faculty',
    price: 0,
    currency: 'USD',
    enrollmentMode: 'native',
    enrollmentStatus: 'open',
    lessonCount: 14,
    hasSlugPage: false,
  },
  {
    id: 'track-ml',
    title: 'Health & Operational Data Science in Practice',
    slug: 'health-operational-data-science',
    thumbnail: '',
    description:
      'Real-world feature engineering, clinical & supply-chain forecasting models, calibration, and reproducible notebooks.',
    track: 'Machine Learning & Data Science',
    level: 'Beginner',
    duration: '8 Weeks',
    instructor: 'Willfort Academy Faculty',
    price: 0,
    currency: 'USD',
    enrollmentMode: 'free',
    enrollmentStatus: 'open',
    lessonCount: 15,
    hasSlugPage: false,
  },
  {
    id: 'track-iot',
    title: 'IoT Telemetry & Edge Monitoring Systems',
    slug: 'iot-telemetry-edge-systems',
    thumbnail: '',
    description:
      'Connect field sensors, cold-chain monitors, and edge devices into reliable real-time cloud telemetry dashboards.',
    track: 'Internet of Things',
    level: 'Intermediate',
    duration: '6 Weeks',
    instructor: 'Willfort Academy Faculty',
    price: 0,
    currency: 'USD',
    enrollmentMode: 'cohort',
    enrollmentStatus: 'waitlist',
    lessonCount: 10,
    hasSlugPage: false,
  },
  {
    id: 'track-enterprise',
    title: 'Technology Enterprises: Product, Supply Chain & Venture Systems',
    slug: 'technology-enterprises-venture-systems',
    thumbnail: '',
    description:
      'Bridge technical architecture with operations, governance, unit economics, and institutional go-to-market execution.',
    track: 'Technology Enterprises',
    level: 'Advanced',
    duration: '6 Weeks',
    instructor: 'Willfort Academy Faculty',
    price: 0,
    currency: 'USD',
    enrollmentMode: 'cohort',
    enrollmentStatus: 'open',
    lessonCount: 12,
    hasSlugPage: false,
  },
];

function resolveTrack(value?: string): AcademyTrack {
  return (ACADEMY_TRACKS as readonly string[]).includes(value ?? '')
    ? (value as AcademyTrack)
    : 'Software Development';
}

function resolveMode(value?: string): EnrollmentMode {
  return (ENROLLMENT_MODES as readonly string[]).includes(value ?? '')
    ? (value as EnrollmentMode)
    : 'free';
}

async function getAcademyData(): Promise<{
  courses: readonly AcademyCourseItem[];
  videos: readonly AcademyVideoItem[];
}> {
  if (!process.env.MONGODB_URI) {
    return { courses: FALLBACK_COURSES, videos: [] };
  }

  try {
    await connectDB();
    const [courseRows, videoRows] = await Promise.all([
      Course.find({ published: true }).sort({ createdAt: -1 }).limit(100).lean<RawCourseRecord[]>(),
      Video.find({ published: true }).sort({ createdAt: -1 }).limit(100).lean<RawVideoRecord[]>(),
    ]);

    const courses: readonly AcademyCourseItem[] = courseRows.length
      ? courseRows.map((row) => {
          const lessonCount = flattenLessonIds(normalizeCourseModules(row)).length;
          return {
            id: String(row._id),
            title: row.title || 'Untitled Course',
            slug: row.slug || String(row._id),
            thumbnail: row.thumbnail || '',
            description: row.description || '',
            track: resolveTrack(row.track),
            level: row.level || 'Beginner',
            duration: row.duration || 'Self-paced',
            instructor: row.instructor || 'Willfort Academy Faculty',
            price: typeof row.price === 'number' ? row.price : 0,
            currency: row.currency || 'USD',
            enrollmentMode: resolveMode(row.enrollmentMode),
            enrollmentStatus: row.enrollmentStatus || 'open',
            lessonCount,
            hasSlugPage: true,
          };
        })
      : FALLBACK_COURSES;

    const videos: readonly AcademyVideoItem[] = videoRows.map((row) => ({
      id: String(row._id),
      title: row.title || 'Untitled Video',
      category: row.category || 'Engineering',
      description: row.description || '',
      duration: row.duration || '',
      sourceUrl: row.sourceUrl || '',
      youtubeId: row.youtubeId || '',
      thumbnailUrl: resolveVideoThumbnail(
        row.sourceUrl || '',
        row.youtubeId || '',
        row.thumbnailUrl || '',
      ),
    }));

    return { courses, videos };
  } catch {
    return { courses: FALLBACK_COURSES, videos: [] };
  }
}

export default async function AcademyPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const [{ courses, videos }, params] = await Promise.all([getAcademyData(), searchParams]);
  const requestedTrack = params.track;
  const initialTrack: 'all' | AcademyTrack = (ACADEMY_TRACKS as readonly string[]).includes(
    requestedTrack ?? '',
  )
    ? (requestedTrack as AcademyTrack)
    : 'all';

  return <AcademyCatalogClient courses={courses} videos={videos} initialTrack={initialTrack} />;
}
