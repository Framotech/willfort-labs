import AdminHeader from '@/components/admin/AdminHeader';
import CoursesManager from '@/components/admin/CoursesManager';

export default function AdminCoursesPage() {
  return (
    <div>
      <AdminHeader
        title="Courses & Students"
        subtitle="Manage Willfort Academy courses, pricing, recorded lectures, assignments, grades, and learners."
      />
      <CoursesManager />
    </div>
  );
}
