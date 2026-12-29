import { redirect } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import SettingsManager from '@/components/admin/SettingsManager';
import { FOUNDER_ONLY_ROLES, requireRole } from '@/lib/rbac';

export default async function AdminSettingsPage() {
  try {
    await requireRole(FOUNDER_ONLY_ROLES);
  } catch {
    redirect('/admin/dashboard');
  }

  return (
    <div>
      <AdminHeader
        title="Firm Settings"
        subtitle="Configure Willfort Labs identity, institutional links, default theme, SEO metadata, and feature flags."
      />
      <SettingsManager />
    </div>
  );
}
