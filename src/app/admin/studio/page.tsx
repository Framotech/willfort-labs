import { redirect } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import StudioManager from '@/components/admin/StudioManager';
import { OPERATIONS_ROLES, requireRole } from '@/lib/rbac';

export default async function AdminStudioPage() {
  try {
    await requireRole(OPERATIONS_ROLES);
  } catch {
    redirect('/admin/dashboard');
  }

  return (
    <div>
      <AdminHeader
        title="Media Studio"
        subtitle="Organize creative showcases, brand visuals, motion clips, and featured highlights."
      />
      <StudioManager />
    </div>
  );
}
