import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import StudentPortalClient, {
  type PortalAssignmentView,
  type PortalEnrollmentView,
  type PortalLectureView,
  type PortalSubmissionView,
} from '@/components/academy/StudentPortalClient';
import { normalizeCourseModules } from '@/lib/academy';
import connectDB from '@/lib/db';
import { getAuthContext } from '@/lib/rbac';
import Assignment from '@/models/Assignment';
import type { ICourseModule } from '@/models/Course';
import '@/models/Course';
import Enrollment from '@/models/Enrollment';
import LectureRecording from '@/models/LectureRecording';
import Submission from '@/models/Submission';

export const metadata: Metadata = {
  title: 'Student Canvas Dashboard | Willfort Academy',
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

interface RawLecture {
  _id: unknown;
  courseId: unknown;
  title?: string;
  description?: string;
  provider?: string;
  recordingUrl?: string;
  slidesUrl?: string;
  duration?: string;
  moduleTitle?: string;
  recordedAt?: Date | string;
}

interface RawAssignment {
  _id: unknown;
  courseId: unknown;
  title?: string;
  instructions?: string;
  type?: string;
  maxPoints?: number;
  dueDate?: Date | string;
  submissionType?: string;
  attachmentUrl?: string;
}

interface RawSubmission {
  _id: unknown;
  assignmentId: unknown;
  courseId: unknown;
  submissionText?: string;
  submissionUrl?: string;
  attachmentUrl?: string;
  status?: 'submitted' | 'graded' | 'returned';
  score?: number | null;
  feedback?: string;
  submittedAt?: Date | string;
  gradedAt?: Date | string;
}

export default async function StudentPortalPage() {
  const authCtx = await getAuthContext();
  if (!authCtx) {
    redirect('/sign-in?redirect_url=/academy/portal');
  }

  let enrollments: PortalEnrollmentView[] = [];
  let lectures: PortalLectureView[] = [];
  let assignments: PortalAssignmentView[] = [];
  let submissions: PortalSubmissionView[] = [];

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const rows = await Enrollment.find({
        clerkUserId: authCtx.userId,
        status: { $ne: 'cancelled' },
      })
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

      const courseIds = enrollments.map((e) => e.courseId);
      if (courseIds.length > 0) {
        const [lectureRows, assignmentRows, submissionRows] = await Promise.all([
          LectureRecording.find({ courseId: { $in: courseIds }, published: true })
            .sort({ order: 1, recordedAt: -1, createdAt: -1 })
            .limit(200)
            .lean<RawLecture[]>(),
          Assignment.find({ courseId: { $in: courseIds }, published: true })
            .sort({ dueDate: 1, order: 1, createdAt: -1 })
            .limit(200)
            .lean<RawAssignment[]>(),
          Submission.find({ clerkUserId: authCtx.userId, courseId: { $in: courseIds } })
            .sort({ submittedAt: -1 })
            .limit(200)
            .lean<RawSubmission[]>(),
        ]);

        lectures = lectureRows.map((l) => ({
          id: String(l._id),
          courseId: String(l.courseId),
          title: l.title || 'Recorded Lecture',
          description: l.description || '',
          provider: l.provider || 'panopto',
          recordingUrl: l.recordingUrl || '',
          slidesUrl: l.slidesUrl || '',
          duration: l.duration || '',
          moduleTitle: l.moduleTitle || '',
          recordedAt: l.recordedAt ? new Date(l.recordedAt).toISOString() : '',
        }));

        assignments = assignmentRows.map((a) => ({
          id: String(a._id),
          courseId: String(a.courseId),
          title: a.title || 'Course Assignment',
          instructions: a.instructions || '',
          type: a.type || 'assignment',
          maxPoints: typeof a.maxPoints === 'number' ? a.maxPoints : 100,
          dueDate: a.dueDate ? new Date(a.dueDate).toISOString() : '',
          submissionType: a.submissionType || 'any',
          attachmentUrl: a.attachmentUrl || '',
        }));

        submissions = submissionRows.map((s) => ({
          id: String(s._id),
          assignmentId: String(s.assignmentId),
          courseId: String(s.courseId),
          submissionText: s.submissionText || '',
          submissionUrl: s.submissionUrl || '',
          attachmentUrl: s.attachmentUrl || '',
          status: s.status || 'submitted',
          score: typeof s.score === 'number' ? s.score : null,
          feedback: s.feedback || '',
          submittedAt: s.submittedAt ? new Date(s.submittedAt).toISOString() : '',
          gradedAt: s.gradedAt ? new Date(s.gradedAt).toISOString() : '',
        }));
      }
    } catch {
      enrollments = [];
    }
  }

  return (
    <StudentPortalClient
      initialEnrollments={enrollments}
      initialLectures={lectures}
      initialAssignments={assignments}
      initialSubmissions={submissions}
    />
  );
}
