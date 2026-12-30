import AdminHeader from '@/components/admin/AdminHeader';
import TestimonialsManager from '@/components/admin/TestimonialsManager';

export default function AdminTestimonialsPage() {
  return (
    <div>
      <AdminHeader
        title="Reviews"
        subtitle="Approve and manage feedback from learners and partners."
      />
      <TestimonialsManager />
    </div>
  );
}
