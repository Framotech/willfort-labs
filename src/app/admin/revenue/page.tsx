import { redirect } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import RevenueManager from '@/components/admin/RevenueManager';
import { FOUNDER_ONLY_ROLES, requireRole } from '@/lib/rbac';

export default async function AdminRevenuePage() {
  try {
    await requireRole(FOUNDER_ONLY_ROLES);
  } catch {
    redirect('/admin/dashboard');
  }

  return (
    <div>
      <AdminHeader
        title="Revenue OS"
        subtitle="Track firm revenue across Willfort Academy, Applied Solutions, Research Grants, Advisory, and SaaS."
      />
      <RevenueManager />
    </div>
  );
}
