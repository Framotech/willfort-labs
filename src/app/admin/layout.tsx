import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { CONTENT_STAFF_ROLES, requireRole } from '@/lib/rbac';

export const metadata: Metadata = {
  title: 'DevOS Pro · Willfort Labs',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let role: 'founder_admin' | 'team_member' | 'instructor' | 'student' = 'student';
  try {
    const ctx = await requireRole(CONTENT_STAFF_ROLES);
    role = ctx.role;
  } catch {
    const { userId } = await auth();
    redirect(userId ? '/' : '/admin/sign-in');
  }

  return (
    <div className="admin-shell flex min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <AdminSidebar role={role} />
      <div className="admin-main flex min-h-screen flex-1 flex-col lg:ml-[268px]">{children}</div>
    </div>
  );
}
