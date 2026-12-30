'use client';

import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  Inbox,
  Layers,
  Newspaper,
  Palette,
  Sparkles,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react';
import type { AppRole } from '@/lib/domain-constants';

export interface DashboardTelemetry {
  projects: number;
  publishedProjects: number;
  lifecycleBreakdown: {
    ideation: number;
    research: number;
    prototype: number;
    pilot: number;
    production: number;
  };
  workItemBreakdown: {
    backlog: number;
    in_progress: number;
    review: number;
    done: number;
  };
  studioTotal: number;
  studioPublished: number;
  studioFeatured: number;
  postsPublished: number;
  postsTotal: number;
  coursesPublished: number;
  enrollmentsTotal: number;
  enrollmentsCompleted: number;
  lecturesTotal: number;
  assignmentsTotal: number;
  ungradedSubmissions: number;
  leadsTotal: number;
  newLeads: number;
  leadStages: {
    new: number;
    qualified: number;
    proposal: number;
    active: number;
    won: number;
  };
  pendingTestimonials: number;
  teamMembers: number;
  receivedRevenue: number;
  pendingRevenue: number;
  overdueRevenue: number;
  revenueStreams: {
    solutions: number;
    academy: number;
    research_grant: number;
    advisory: number;
    saas: number;
    other: number;
  };
}

export interface RecentLeadItem {
  _id: string;
  name: string;
  email: string;
  organization?: string;
  inquiryType?: string;
  stage?: string;
  status: string;
  subject?: string;
}

export interface WorkItemPreview {
  _id: string;
  projectId: string;
  title: string;
  type: string;
  status: string;
  priority: string;
}

function ProgressRing({ percent, label }: { percent: number; label: string }) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="7"
        />
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-lg font-bold tabular-nums text-[var(--ink-primary)]">{clamped}%</span>
        <span className="text-[10px] font-medium text-[var(--ink-muted)]">{label}</span>
      </div>
    </div>
  );
}

export default function DashboardClient({
  role,
  telemetry,
  recentLeads,
  openWorkItems,
}: {
  role: AppRole;
  telemetry: DashboardTelemetry;
  recentLeads: RecentLeadItem[];
  openWorkItems: WorkItemPreview[];
}) {
  const isFounder = role === 'founder_admin';
  const isOps = role === 'founder_admin' || role === 'team_member';

  const totalWorkItems =
    telemetry.workItemBreakdown.backlog +
    telemetry.workItemBreakdown.in_progress +
    telemetry.workItemBreakdown.review +
    telemetry.workItemBreakdown.done;
  const workItemCompletion =
    totalWorkItems > 0 ? (telemetry.workItemBreakdown.done / totalWorkItems) * 100 : 100;

  const totalRevenue =
    telemetry.receivedRevenue + telemetry.pendingRevenue + telemetry.overdueRevenue;
  const collectionRate = totalRevenue > 0 ? (telemetry.receivedRevenue / totalRevenue) * 100 : 0;

  const attentionItems = [
    {
      show: telemetry.ungradedSubmissions > 0,
      count: telemetry.ungradedSubmissions,
      label: 'student assignments to grade',
      href: '/admin/courses',
      tone: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    },
    {
      show: isOps && telemetry.newLeads > 0,
      count: telemetry.newLeads,
      label: 'new inquiries to review',
      href: '/admin/leads',
      tone: 'border-blue-500/25 bg-[var(--accent-tint)] text-[var(--accent)]',
    },
    {
      show: isFounder && telemetry.overdueRevenue > 0,
      count: `$${telemetry.overdueRevenue.toLocaleString()}`,
      label: 'overdue invoice balance',
      href: '/admin/revenue',
      tone: 'border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400',
    },
    {
      show: isOps && telemetry.pendingTestimonials > 0,
      count: telemetry.pendingTestimonials,
      label: 'reviews waiting for approval',
      href: '/admin/testimonials',
      tone: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300',
    },
  ].filter((item) => item.show);

  const revenueStreamRows = [
    {
      label: 'Products & Solutions',
      value: telemetry.revenueStreams.solutions,
      color: 'bg-blue-500',
    },
    { label: 'Willfort Academy', value: telemetry.revenueStreams.academy, color: 'bg-emerald-500' },
    {
      label: 'Grants & Research',
      value: telemetry.revenueStreams.research_grant,
      color: 'bg-indigo-500',
    },
    { label: 'Advisory', value: telemetry.revenueStreams.advisory, color: 'bg-amber-500' },
    {
      label: 'Subscriptions & Other',
      value: telemetry.revenueStreams.saas + telemetry.revenueStreams.other,
      color: 'bg-teal-500',
    },
  ];
  const maxStreamValue = Math.max(...revenueStreamRows.map((r) => r.value), 1);

  const lifecycleRows = [
    { label: 'Live', count: telemetry.lifecycleBreakdown.production, color: 'bg-emerald-500' },
    { label: 'Pilot', count: telemetry.lifecycleBreakdown.pilot, color: 'bg-blue-500' },
    { label: 'Prototype', count: telemetry.lifecycleBreakdown.prototype, color: 'bg-indigo-500' },
    { label: 'Exploring', count: telemetry.lifecycleBreakdown.research, color: 'bg-teal-500' },
    { label: 'Ideas', count: telemetry.lifecycleBreakdown.ideation, color: 'bg-slate-400' },
  ];
  const maxLifecycle = Math.max(...lifecycleRows.map((r) => r.count), 1);

  const funnelRows = [
    { label: 'New', count: telemetry.leadStages.new, color: 'bg-blue-500' },
    { label: 'Qualified', count: telemetry.leadStages.qualified, color: 'bg-sky-500' },
    { label: 'Proposal', count: telemetry.leadStages.proposal, color: 'bg-indigo-500' },
    { label: 'Active', count: telemetry.leadStages.active, color: 'bg-teal-500' },
    { label: 'Won', count: telemetry.leadStages.won, color: 'bg-emerald-500' },
  ];
  const maxFunnel = Math.max(...funnelRows.map((r) => r.count), 1);

  const priorityTone: Record<string, string> = {
    critical: 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/25',
    high: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
    medium: 'bg-[var(--accent-tint)] text-[var(--accent)] border-transparent',
    low: 'bg-[var(--bg-elevated)] text-[var(--ink-muted)] border-[var(--border-subtle)]',
  };

  return (
    <div className="space-y-6 p-6 lg:p-8">
      {/* Calm Executive Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-2xs sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full opacity-60 blur-3xl"
          style={{ background: 'var(--accent-tint)' }}
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-tint)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Willfort Pulse</span>
            </div>
            <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Willfort at a glance
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--ink-secondary)]">
              {telemetry.publishedProjects} live products · {telemetry.studioPublished} studio
              showcases · {telemetry.enrollmentsTotal} Academy students · {telemetry.postsPublished}{' '}
              published stories
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {isOps && (
              <Link
                href="/admin/studio"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white no-underline transition-colors hover:bg-[var(--accent-hover)]"
              >
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Media Studio</span>
              </Link>
            )}
            <Link
              href="/admin/courses"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Academy</span>
            </Link>
            {isOps && (
              <Link
                href="/admin/projects"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Layers className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                <span>Products</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Needs Attention Action Strip */}
      {attentionItems.length > 0 && (
        <section aria-label="Items needing attention" className="flex flex-wrap gap-2.5">
          {attentionItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold no-underline transition-transform hover:-translate-y-0.5 ${item.tone}`}
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                <strong>{item.count}</strong> {item.label}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ))}
        </section>
      )}

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isFounder && (
          <Link
            href="/admin/revenue"
            className="group rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <DollarSign className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                {Math.round(collectionRate)}% collected
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-[var(--ink-primary)]">
              ${telemetry.receivedRevenue.toLocaleString()}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
              Revenue Received
            </div>
            <div className="mt-1 text-xs text-[var(--ink-muted)]">
              ${telemetry.pendingRevenue.toLocaleString()} pending · $
              {telemetry.overdueRevenue.toLocaleString()} overdue
            </div>
          </Link>
        )}

        <Link
          href="/admin/courses"
          className="group rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-tint)] text-[var(--accent)]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              {telemetry.coursesPublished} live courses
            </span>
          </div>
          <div className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-[var(--ink-primary)]">
            {telemetry.enrollmentsTotal}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
            Academy Students
          </div>
          <div className="mt-1 text-xs text-[var(--ink-muted)]">
            {telemetry.lecturesTotal} lectures · {telemetry.assignmentsTotal} assignments
          </div>
        </Link>

        {isOps && (
          <Link
            href="/admin/studio"
            className="group rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Palette className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {telemetry.studioFeatured} featured
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-[var(--ink-primary)]">
              {telemetry.studioTotal}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
              Media Studio
            </div>
            <div className="mt-1 text-xs text-[var(--ink-muted)]">
              {telemetry.studioPublished} live · {telemetry.studioTotal - telemetry.studioPublished}{' '}
              drafts
            </div>
          </Link>
        )}

        {isOps && (
          <Link
            href="/admin/leads"
            className="group rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-500/10 text-[var(--accent-secondary)]">
                <Inbox className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-[var(--accent-secondary)]">
                {telemetry.newLeads} new
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-[var(--ink-primary)]">
              {telemetry.leadsTotal}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">Inquiries</div>
            <div className="mt-1 text-xs text-[var(--ink-muted)]">
              {telemetry.leadStages.active} active · {telemetry.leadStages.won} confirmed
            </div>
          </Link>
        )}

        {!isFounder && (
          <Link
            href="/admin/blog"
            className="group rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Newspaper className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                {telemetry.postsTotal} total
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-[var(--ink-primary)]">
              {telemetry.postsPublished}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
              Stories &amp; Insights
            </div>
            <div className="mt-1 text-xs text-[var(--ink-muted)]">Published articles</div>
          </Link>
        )}
      </section>

      {/* Analytics Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {isOps && (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 xl:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)]">Product Progress</h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Task completion and product stages
                </p>
              </div>
              <Link
                href="/admin/projects"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                View products &rarr;
              </Link>
            </div>

            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <ProgressRing percent={workItemCompletion} label="Done" />
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--ink-muted)]">Planned</span>
                    <span className="font-semibold tabular-nums text-[var(--ink-primary)]">
                      {telemetry.workItemBreakdown.backlog}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--ink-muted)]">In Progress</span>
                    <span className="font-semibold tabular-nums text-[var(--accent)]">
                      {telemetry.workItemBreakdown.in_progress}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--ink-muted)]">In Review</span>
                    <span className="font-semibold tabular-nums text-amber-500">
                      {telemetry.workItemBreakdown.review}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--ink-muted)]">Completed</span>
                    <span className="font-semibold tabular-nums text-emerald-500">
                      {telemetry.workItemBreakdown.done}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Products by Stage ({telemetry.projects})
                </div>
                {lifecycleRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-secondary)]">{row.label}</span>
                      <span className="font-semibold tabular-nums text-[var(--ink-primary)]">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{
                          width: `${Math.max((row.count / maxLifecycle) * 100, row.count > 0 ? 8 : 0)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {isFounder ? (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 xl:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)]">Revenue Breakdown</h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  ${totalRevenue.toLocaleString()} total tracked across categories
                </p>
              </div>
              <Link
                href="/admin/revenue"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                Open finance &rarr;
              </Link>
            </div>

            <div className="mt-6 space-y-3.5">
              {revenueStreamRows.map((stream) => (
                <div key={stream.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--ink-secondary)]">{stream.label}</span>
                    <span className="font-semibold tabular-nums text-[var(--ink-primary)]">
                      ${stream.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                    <div
                      className={`h-full rounded-full ${stream.color} transition-all duration-500`}
                      style={{
                        width: `${Math.max((stream.value / maxStreamValue) * 100, stream.value > 0 ? 5 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 xl:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)]">Academy Overview</h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Recorded lectures, assignments, and grading
                </p>
              </div>
              <Link
                href="/admin/courses"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                Manage Academy &rarr;
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <Video className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <div className="mt-2 text-xl font-bold tabular-nums text-[var(--ink-primary)]">
                  {telemetry.lecturesTotal}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">Recorded Lectures</div>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <ClipboardCheck className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <div className="mt-2 text-xl font-bold tabular-nums text-[var(--ink-primary)]">
                  {telemetry.ungradedSubmissions}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">To Grade</div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Secondary Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {isOps && (
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--ink-primary)]">Inquiry Pipeline</h3>
                <Link
                  href="/admin/leads"
                  className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
                >
                  View all &rarr;
                </Link>
              </div>
              <div className="space-y-3">
                {funnelRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-secondary)]">{row.label}</span>
                      <span className="font-semibold tabular-nums text-[var(--ink-primary)]">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                      <div
                        className={`h-full rounded-full ${row.color}`}
                        style={{
                          width: `${Math.max((row.count / maxFunnel) * 100, row.count > 0 ? 8 : 0)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/admin/blog"
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 no-underline transition-colors hover:border-[var(--accent)]/60"
              >
                <Newspaper className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <div className="mt-2 text-lg font-bold tabular-nums text-[var(--ink-primary)]">
                  {telemetry.postsPublished}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">Stories Live</div>
              </Link>
              <Link
                href={isFounder ? '/admin/team' : '/admin/courses'}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 no-underline transition-colors hover:border-[var(--accent)]/60"
              >
                <Users className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                <div className="mt-2 text-lg font-bold tabular-nums text-[var(--ink-primary)]">
                  {isFounder ? telemetry.teamMembers : telemetry.enrollmentsCompleted}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">
                  {isFounder ? 'Team Profiles' : 'Certificates'}
                </div>
              </Link>
            </div>
          </div>
        )}

        {isOps && (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">Upcoming Tasks</h3>
              <Link
                href="/admin/projects"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                View all &rarr;
              </Link>
            </div>

            {openWorkItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] px-4 py-10 text-center">
                <CheckCircle2 className="mb-2 h-6 w-6 text-emerald-500" aria-hidden="true" />
                <p className="text-sm font-semibold text-[var(--ink-primary)]">All caught up</p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Add tasks inside any product to track progress here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {openWorkItems.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-semibold text-[var(--ink-primary)]">
                        {item.title}
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                          priorityTone[item.priority] ?? priorityTone.medium
                        }`}
                      >
                        {item.priority}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] capitalize text-[var(--ink-muted)]">
                      <span>{item.type}</span>
                      <span>·</span>
                      <span>{item.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {isOps && (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">Recent Inquiries</h3>
              <Link
                href="/admin/leads"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                View all &rarr;
              </Link>
            </div>
            {recentLeads.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] px-4 py-10 text-center text-xs text-[var(--ink-muted)]">
                No inquiries yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentLeads.map((lead) => (
                  <div
                    key={lead._id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                        {lead.name}
                        {lead.organization ? (
                          <span className="font-normal text-[var(--ink-muted)]">
                            {' '}
                            · {lead.organization}
                          </span>
                        ) : null}
                      </div>
                      <div className="truncate text-xs text-[var(--ink-muted)]">
                        {lead.subject || lead.email}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                          lead.status === 'new'
                            ? 'bg-[var(--accent-tint)] text-[var(--accent)]'
                            : 'bg-[var(--bg-elevated)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {lead.stage || lead.status}
                      </span>
                      {lead.inquiryType && (
                        <span className="text-[10px] capitalize text-[var(--ink-muted)]">
                          {lead.inquiryType}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
