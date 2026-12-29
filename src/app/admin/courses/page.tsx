import AdminHeader from '@/components/admin/AdminHeader';
import CoursesManager from '@/components/admin/CoursesManager';

export default function AdminCoursesPage() {
  return (
    <div>
      <AdminHeader
        title="Academy OS · Courses & Learners"
        subtitle="Manage the 6 Willfort Academy tracks, native LMS modules/lessons, checkout modes, and enrolled students."
      />
      <CoursesManager />
    </div>
  );
}
