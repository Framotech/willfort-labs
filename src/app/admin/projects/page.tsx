import { redirect } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import ProjectsManager from '@/components/admin/ProjectsManager';
import { OPERATIONS_ROLES, requireRole } from '@/lib/rbac';

export default async function AdminProjectsPage() {
  try {
    await requireRole(OPERATIONS_ROLES);
  } catch {
    redirect('/admin/dashboard');
  }

  return (
    <div>
      <AdminHeader
        title="Products"
        subtitle="Manage Willfort products, case studies, tasks, and public showcase visibility."
      />
      <ProjectsManager />
    </div>
  );
}
