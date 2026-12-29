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
        title="Projects & R&D OS"
        subtitle="Manage applied engineering builds, milestones, tasks, and public /solutions showcase visibility."
      />
      <ProjectsManager />
    </div>
  );
}
