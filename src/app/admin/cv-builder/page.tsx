import AdminHeader from '@/components/admin/AdminHeader';
import CVBuilderClient from '@/components/admin/cv/CVBuilderClient';

export default function CVBuilderPage() {
  return (
    <div>
      <AdminHeader
        title="Profile & Bio"
        subtitle="Create, preview, export, and share executive profiles and resumes."
      />
      <CVBuilderClient />
    </div>
  );
}
