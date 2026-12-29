import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import StudentPortalClient, {
  type PortalEnrollmentView,
} from '@/components/academy/StudentPortalClient';
import { normalizeCourseModules } from '@/lib/academy';
import connectDB from '@/lib/db';
import { getAuthContext } from '@/lib/rbac';
import type { ICourseModule } from '@/models/Course';
import '@/models/Course';
import Enrollment from '@/models/Enrollment';

export const metadata: Metadata = {
  title: 'Student Portal',
  robots: {
    index: false,
    follow: false,
  },
};

interface PopulatedCourse {
  _id: unknown;
  title?: string;
  slug?: string;
  track?: string;
  category?: string;
  instructor?: string;
  modules?: ICourseModule[];
  lessons?: string[];
  curriculum?: string[];
  introVideoUrl?: string;
}

interface PopulatedEnrollment {
  _id: unknown;
  courseId?: PopulatedCourse | null;
  status?: 'active' | 'completed' | 'cancelled';
  progressPercent?: number;
  completedLessonIds?: string[];
  certificateId?: string;
}

export default async function StudentPortalPage() {
  const authCtx = await getAuthContext();
  if (!authCtx) {
    redirect('/sign-in?redirect_url=/academy/portal');
  }

  let enrollments: PortalEnrollmentView[] = [];

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const rows = await Enrollment.find({ clerkUserId: authCtx.userId })
        .sort({ enrolledAt: -1 })
        .populate({
          path: 'courseId',
          select: 'title slug track category instructor modules lessons curriculum introVideoUrl',
        })
        .limit(50)
        .lean<PopulatedEnrollment[]>();

      enrollments = rows
        .filter((row): row is PopulatedEnrollment & { courseId: PopulatedCourse } =>
          Boolean(row.courseId),
        )
        .map((row) => ({
          enrollmentId: String(row._id),
          courseId: String(row.courseId._id),
          courseTitle: row.courseId.title || 'Enrolled Course',
          courseSlug: row.courseId.slug || String(row.courseId._id),
          track: row.courseId.track || row.courseId.category || 'Willfort Academy',
          instructor: row.courseId.instructor || 'Willfort Academy Faculty',
          status: row.status || 'active',
          progressPercent: typeof row.progressPercent === 'number' ? row.progressPercent : 0,
          completedLessonIds: Array.isArray(row.completedLessonIds) ? row.completedLessonIds : [],
          certificateId: row.certificateId || '',
          modules: normalizeCourseModules(row.courseId),
        }));
    } catch {
      enrollments = [];
    }
  }

  return <StudentPortalClient initialEnrollments={enrollments} roleLabel={authCtx.role} />;
}
