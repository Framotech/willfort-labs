import { redirect } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import LeadsManager from '@/components/admin/LeadsManager';
import { OPERATIONS_ROLES, requireRole } from '@/lib/rbac';

export default async function AdminLeadsPage() {
  try {
    await requireRole(OPERATIONS_ROLES);
  } catch {
    redirect('/admin/dashboard');
  }

  return (
    <div>
      <AdminHeader
        title="Partner CRM"
        subtitle="Manage enterprise partnerships, research collaborations, Academy cohorts, and inbound inquiries."
      />
      <LeadsManager />
    </div>
  );
}
