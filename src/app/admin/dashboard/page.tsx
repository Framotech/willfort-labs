import connectDB from '@/lib/db';
import { getAuthContext, type AppRole } from '@/lib/rbac';
import Course from '@/models/Course';
import Enrollment from '@/models/Enrollment';
import Lead from '@/models/Lead';
import Post from '@/models/Post';
import Project from '@/models/Project';
import Revenue from '@/models/Revenue';
import TeamMember from '@/models/TeamMember';
import Testimonial from '@/models/Testimonial';
import WorkItem from '@/models/WorkItem';
import AdminHeader from '@/components/admin/AdminHeader';
import DashboardClient, {
  type DashboardStats,
  type RecentLeadItem,
  type WorkItemPreview,
} from '@/components/admin/DashboardClient';

async function getDashboardData(): Promise<{
  stats: DashboardStats;
  recentLeads: RecentLeadItem[];
  openWorkItems: WorkItemPreview[];
}> {
  try {
    await connectDB();
    const [
      projects,
      publishedProjects,
      openWorkItemsCount,
      posts,
      courses,
      enrollments,
      leads,
      newLeads,
      pendingTestimonials,
      teamMembers,
      revenueEntries,
      recentLeadsRaw,
      openWorkItemsRaw,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ published: true }),
      WorkItem.countDocuments({ status: { $ne: 'done' } }),
      Post.countDocuments({ published: true }),
      Course.countDocuments({ published: true }),
      Enrollment.countDocuments(),
      Lead.countDocuments(),
      Lead.countDocuments({ status: 'new' }),
      Testimonial.countDocuments({ approved: false }),
      TeamMember.countDocuments(),
      Revenue.find({}, { amount: 1, status: 1 }).lean(),
      Lead.find().sort({ createdAt: -1 }).limit(6).lean(),
      WorkItem.find({ status: { $ne: 'done' } })
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    let receivedRevenue = 0;
    let pendingRevenue = 0;
    for (const entry of revenueEntries as Array<{ amount?: number; status?: string }>) {
      const amt = Number(entry.amount ?? 0);
      if (entry.status === 'received') receivedRevenue += amt;
      if (entry.status === 'pending' || entry.status === 'overdue') pendingRevenue += amt;
    }

    return {
      stats: {
        projects,
        publishedProjects,
        openWorkItems: openWorkItemsCount,
        posts,
        courses,
        enrollments,
        leads,
        newLeads,
        pendingTestimonials,
        teamMembers,
        receivedRevenue,
        pendingRevenue,
      },
      recentLeads: JSON.parse(JSON.stringify(recentLeadsRaw)) as RecentLeadItem[],
      openWorkItems: JSON.parse(JSON.stringify(openWorkItemsRaw)) as WorkItemPreview[],
    };
  } catch {
    return {
      stats: {
        projects: 0,
        publishedProjects: 0,
        openWorkItems: 0,
        posts: 0,
        courses: 0,
        enrollments: 0,
        leads: 0,
        newLeads: 0,
        pendingTestimonials: 0,
        teamMembers: 0,
        receivedRevenue: 0,
        pendingRevenue: 0,
      },
      recentLeads: [],
      openWorkItems: [],
    };
  }
}

export default async function DashboardPage() {
  const [authCtx, data] = await Promise.all([getAuthContext(), getDashboardData()]);
  const role: AppRole = authCtx?.role ?? 'team_member';

  return (
    <div>
      <AdminHeader
        title="Command Center"
        subtitle="Real-time operational overview across Willfort Labs R&D, Academy LMS, and Partnerships."
      />
      <DashboardClient
        role={role}
        stats={data.stats}
        recentLeads={data.recentLeads}
        openWorkItems={data.openWorkItems}
      />
    </div>
  );
}
