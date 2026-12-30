import AdminHeader from '@/components/admin/AdminHeader';
import BlogManager from '@/components/admin/BlogManager';

export default function AdminBlogPage() {
  return (
    <div>
      <AdminHeader
        title="Stories & Insights"
        subtitle="Write and publish stories, product perspectives, and insights for Willfort."
      />
      <BlogManager />
    </div>
  );
}
