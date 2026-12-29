import AdminHeader from '@/components/admin/AdminHeader';
import BlogManager from '@/components/admin/BlogManager';

export default function AdminBlogPage() {
  return (
    <div>
      <AdminHeader
        title="Research & Publishing"
        subtitle="Author DeepMinds research papers, clinical briefs, architecture notes, and technical posts for /research."
      />
      <BlogManager />
    </div>
  );
}
