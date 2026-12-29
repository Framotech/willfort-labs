import { redirect } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import TeamManager from '@/components/admin/TeamManager';
import { FOUNDER_ONLY_ROLES, requireRole } from '@/lib/rbac';

export default async function AdminTeamPage() {
  try {
    await requireRole(FOUNDER_ONLY_ROLES);
  } catch {
    redirect('/admin/dashboard');
  }

  return (
    <div>
      <AdminHeader
        title="Team & RBAC Roster"
        subtitle="Manage Willfort Labs researchers, engineers, instructors, Clerk roles, and public /about leadership visibility."
      />
      <TeamManager />
    </div>
  );
}
