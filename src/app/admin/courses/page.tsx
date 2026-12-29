import AdminHeader from '@/components/admin/AdminHeader';
import CoursesManager from '@/components/admin/CoursesManager';

export default function AdminCoursesPage() {
  return (
    <div>
      <AdminHeader
        title="Academy Command Centre"
        subtitle="Manage courses, tuition pricing, Panopto recorded lectures, assignments, grading, and enrolled students."
      />
      <CoursesManager />
    </div>
  );
}
