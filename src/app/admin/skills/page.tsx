import AdminHeader from '@/components/admin/AdminHeader';
import SkillsManager from '@/components/admin/SkillsManager';

export default function AdminSkillsPage() {
  return (
    <div>
      <AdminHeader title="Expertise" subtitle="Manage company capabilities and focus areas." />
      <SkillsManager />
    </div>
  );
}
