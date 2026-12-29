import connectDB from '@/lib/db';
import { getAuthContext, type AppRole } from '@/lib/rbac';
import Assignment from '@/models/Assignment';
import Course from '@/models/Course';
import Enrollment from '@/models/Enrollment';
import Lead from '@/models/Lead';
import LectureRecording from '@/models/LectureRecording';
import Post from '@/models/Post';
import Project from '@/models/Project';
import Revenue from '@/models/Revenue';
import Studio from '@/models/Studio';
import Submission from '@/models/Submission';
import TeamMember from '@/models/TeamMember';
import Testimonial from '@/models/Testimonial';
import WorkItem from '@/models/WorkItem';
import AdminHeader from '@/components/admin/AdminHeader';
import DashboardClient, {
  type DashboardTelemetry,
  type RecentLeadItem,
  type WorkItemPreview,
} from '@/components/admin/DashboardClient';

async function getDashboardTelemetry(): Promise<{
  telemetry: DashboardTelemetry;
  recentLeads: RecentLeadItem[];
  openWorkItems: WorkItemPreview[];
}> {
  const emptyTelemetry: DashboardTelemetry = {
    projects: 0,
    publishedProjects: 0,
    lifecycleBreakdown: { ideation: 0, research: 0, prototype: 0, pilot: 0, production: 0 },
    workItemBreakdown: { backlog: 0, in_progress: 0, review: 0, done: 0 },
    studioTotal: 0,
    studioPublished: 0,
    studioFeatured: 0,
    postsPublished: 0,
    postsTotal: 0,
    coursesPublished: 0,
    enrollmentsTotal: 0,
    enrollmentsCompleted: 0,
    lecturesTotal: 0,
    assignmentsTotal: 0,
    ungradedSubmissions: 0,
    leadsTotal: 0,
    newLeads: 0,
    leadStages: { new: 0, qualified: 0, proposal: 0, active: 0, won: 0 },
    pendingTestimonials: 0,
    teamMembers: 0,
    receivedRevenue: 0,
    pendingRevenue: 0,
    overdueRevenue: 0,
    revenueStreams: {
      solutions: 0,
      academy: 0,
      research_grant: 0,
      advisory: 0,
      saas: 0,
      other: 0,
    },
  };

  try {
    await connectDB();
    const [
      projectRows,
      workItemRows,
      studioTotal,
      studioPublished,
      studioFeatured,
      postsTotal,
      postsPublished,
      coursesPublished,
      enrollmentsTotal,
      enrollmentsCompleted,
      lecturesTotal,
      assignmentsTotal,
      ungradedSubmissions,
      leadRows,
      pendingTestimonials,
      teamMembers,
      revenueRows,
      recentLeadsRaw,
      openWorkItemsRaw,
    ] = await Promise.all([
      Project.find({}, { published: 1, lifecycleStage: 1 }).lean<
        Array<{ published?: boolean; lifecycleStage?: string }>
      >(),
      WorkItem.find({}, { status: 1 }).lean<Array<{ status?: string }>>(),
      Studio.countDocuments(),
      Studio.countDocuments({ published: true }),
      Studio.countDocuments({ featured: true }),
      Post.countDocuments(),
      Post.countDocuments({ published: true }),
      Course.countDocuments({ published: true }),
      Enrollment.countDocuments(),
      Enrollment.countDocuments({ status: 'completed' }),
      LectureRecording.countDocuments(),
      Assignment.countDocuments(),
      Submission.countDocuments({ status: 'submitted' }),
      Lead.find({}, { status: 1, stage: 1 }).lean<Array<{ status?: string; stage?: string }>>(),
      Testimonial.countDocuments({ approved: false }),
      TeamMember.countDocuments(),
      Revenue.find({}, { amount: 1, status: 1, category: 1 }).lean<
        Array<{ amount?: number; status?: string; category?: string }>
      >(),
      Lead.find().sort({ createdAt: -1 }).limit(6).lean(),
      WorkItem.find({ status: { $ne: 'done' } })
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    const lifecycleBreakdown = { ideation: 0, research: 0, prototype: 0, pilot: 0, production: 0 };
    let publishedProjects = 0;
    for (const p of projectRows) {
      if (p.published) publishedProjects += 1;
      const stage = p.lifecycleStage as keyof typeof lifecycleBreakdown | undefined;
      if (stage && stage in lifecycleBreakdown) {
        lifecycleBreakdown[stage] += 1;
      } else {
        lifecycleBreakdown.prototype += 1;
      }
    }

    const workItemBreakdown = { backlog: 0, in_progress: 0, review: 0, done: 0 };
    for (const w of workItemRows) {
      const st = w.status as keyof typeof workItemBreakdown | undefined;
      if (st && st in workItemBreakdown) workItemBreakdown[st] += 1;
    }

    const leadStages = { new: 0, qualified: 0, proposal: 0, active: 0, won: 0 };
    let newLeads = 0;
    for (const l of leadRows) {
      if (l.status === 'new') newLeads += 1;
      const st = (l.stage || 'new') as keyof typeof leadStages;
      if (st in leadStages) leadStages[st] += 1;
    }

    let receivedRevenue = 0;
    let pendingRevenue = 0;
    let overdueRevenue = 0;
    const revenueStreams = {
      solutions: 0,
      academy: 0,
      research_grant: 0,
      advisory: 0,
      saas: 0,
      other: 0,
    };

    for (const r of revenueRows) {
      const amt = Number(r.amount ?? 0);
      if (r.status === 'received') receivedRevenue += amt;
      else if (r.status === 'pending') pendingRevenue += amt;
      else if (r.status === 'overdue') overdueRevenue += amt;

      if (r.category === 'solutions' || r.category === 'freelance') {
        revenueStreams.solutions += amt;
      } else if (r.category === 'academy' || r.category === 'course') {
        revenueStreams.academy += amt;
      } else if (r.category === 'research_grant') {
        revenueStreams.research_grant += amt;
      } else if (r.category === 'advisory' || r.category === 'consulting') {
        revenueStreams.advisory += amt;
      } else if (r.category === 'saas') {
        revenueStreams.saas += amt;
      } else {
        revenueStreams.other += amt;
      }
    }

    return {
      telemetry: {
        projects: projectRows.length,
        publishedProjects,
        lifecycleBreakdown,
        workItemBreakdown,
        studioTotal,
        studioPublished,
        studioFeatured,
        postsPublished,
        postsTotal,
        coursesPublished,
        enrollmentsTotal,
        enrollmentsCompleted,
        lecturesTotal,
        assignmentsTotal,
        ungradedSubmissions,
        leadsTotal: leadRows.length,
        newLeads,
        leadStages,
        pendingTestimonials,
        teamMembers,
        receivedRevenue,
        pendingRevenue,
        overdueRevenue,
        revenueStreams,
      },
      recentLeads: JSON.parse(JSON.stringify(recentLeadsRaw)) as RecentLeadItem[],
      openWorkItems: JSON.parse(JSON.stringify(openWorkItemsRaw)) as WorkItemPreview[],
    };
  } catch {
    return { telemetry: emptyTelemetry, recentLeads: [], openWorkItems: [] };
  }
}

export default async function DashboardPage() {
  const [authCtx, data] = await Promise.all([getAuthContext(), getDashboardTelemetry()]);
  const role: AppRole = authCtx?.role ?? 'team_member';

  return (
    <div>
      <AdminHeader
        title="Command Center"
        subtitle="Executive operational telemetry across R&D delivery, Admin Studio, Willfort Academy LMS, and Partnerships."
      />
      <DashboardClient
        role={role}
        telemetry={data.telemetry}
        recentLeads={data.recentLeads}
        openWorkItems={data.openWorkItems}
      />
    </div>
  );
}
