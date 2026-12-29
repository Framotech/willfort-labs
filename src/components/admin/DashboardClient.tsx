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
  FlaskConical,
  Inbox,
  Layers,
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
          strokeWidth="8"
        />
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-lg font-bold text-[var(--ink-primary)]">{clamped}%</span>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          {label}
        </span>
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
      label: 'student submissions waiting for grades',
      href: '/admin/courses',
      tone: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    },
    {
      show: isOps && telemetry.newLeads > 0,
      count: telemetry.newLeads,
      label: 'unread partner inquiries in CRM',
      href: '/admin/leads',
      tone: 'border-blue-500/30 bg-blue-500/10 text-[var(--accent)]',
    },
    {
      show: isFounder && telemetry.overdueRevenue > 0,
      count: `$${telemetry.overdueRevenue.toLocaleString()}`,
      label: 'overdue invoice balance',
      href: '/admin/revenue',
      tone: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    },
    {
      show: isOps && telemetry.pendingTestimonials > 0,
      count: telemetry.pendingTestimonials,
      label: 'testimonials awaiting approval',
      href: '/admin/testimonials',
      tone: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300',
    },
  ].filter((item) => item.show);

  const revenueStreamRows = [
    { label: 'Applied Solutions', value: telemetry.revenueStreams.solutions, color: 'bg-blue-500' },
    { label: 'Willfort Academy', value: telemetry.revenueStreams.academy, color: 'bg-emerald-500' },
    {
      label: 'Research Grants',
      value: telemetry.revenueStreams.research_grant,
      color: 'bg-indigo-500',
    },
    { label: 'Advisory', value: telemetry.revenueStreams.advisory, color: 'bg-amber-500' },
    {
      label: 'SaaS & Other',
      value: telemetry.revenueStreams.saas + telemetry.revenueStreams.other,
      color: 'bg-teal-500',
    },
  ];
  const maxStreamValue = Math.max(...revenueStreamRows.map((r) => r.value), 1);

  const lifecycleRows = [
    {
      label: 'Production',
      count: telemetry.lifecycleBreakdown.production,
      color: 'bg-emerald-500',
    },
    { label: 'Pilot', count: telemetry.lifecycleBreakdown.pilot, color: 'bg-blue-500' },
    { label: 'Prototype', count: telemetry.lifecycleBreakdown.prototype, color: 'bg-indigo-500' },
    { label: 'Research', count: telemetry.lifecycleBreakdown.research, color: 'bg-teal-500' },
    { label: 'Ideation', count: telemetry.lifecycleBreakdown.ideation, color: 'bg-slate-400' },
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
    critical: 'bg-red-500/15 text-red-500 border-red-500/30',
    high: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    medium: 'bg-[var(--accent-tint)] text-[var(--accent)] border-[var(--border-green)]',
    low: 'bg-[var(--bg-surface)] text-[var(--ink-muted)] border-[var(--border-subtle)]',
  };

  return (
    <div className="space-y-6 p-6 lg:p-8">
      {/* Executive Command Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-6 text-white shadow-sm sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-300 backdrop-blur-xs">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>DevOS Pro Executive Console · Live Telemetry</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Willfort Labs Operational Overview
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              {telemetry.publishedProjects} live solutions · {telemetry.studioPublished} studio
              showcases · {telemetry.enrollmentsTotal} Academy learners · {telemetry.postsPublished}{' '}
              DeepMinds publications.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {isOps && (
              <Link
                href="/admin/studio"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 no-underline transition-colors hover:bg-sky-50"
              >
                <Palette className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                <span>Admin Studio</span>
              </Link>
            )}
            <Link
              href="/admin/courses"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white no-underline backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <BookOpen className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              <span>Academy Command</span>
            </Link>
            {isOps && (
              <Link
                href="/admin/projects"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white no-underline backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <Layers className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>R&amp;D Board</span>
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
            className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                <DollarSign className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                {Math.round(collectionRate)}% collected
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              ${telemetry.receivedRevenue.toLocaleString()}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
              Received Revenue
            </div>
            <div className="mt-1 text-xs text-[var(--ink-muted)]">
              ${telemetry.pendingRevenue.toLocaleString()} pending · $
              {telemetry.overdueRevenue.toLocaleString()} overdue
            </div>
          </Link>
        )}

        <Link
          href="/admin/courses"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-tint)] text-[var(--accent)]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-[var(--ink-muted)]">
              {telemetry.coursesPublished} live courses
            </span>
          </div>
          <div className="mt-4 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            {telemetry.enrollmentsTotal}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
            Academy Learners
          </div>
          <div className="mt-1 text-xs text-[var(--ink-muted)]">
            {telemetry.lecturesTotal} Panopto lectures · {telemetry.assignmentsTotal} assignments
          </div>
        </Link>

        {isOps && (
          <Link
            href="/admin/studio"
            className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
                <Palette className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {telemetry.studioFeatured} featured
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              {telemetry.studioTotal}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
              Studio Showcase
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
            className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/12 text-[var(--accent-secondary)]">
                <Inbox className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-[var(--accent-secondary)]">
                {telemetry.newLeads} unread
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              {telemetry.leadsTotal}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
              Partner CRM Pipeline
            </div>
            <div className="mt-1 text-xs text-[var(--ink-muted)]">
              {telemetry.leadStages.active} active · {telemetry.leadStages.won} won
            </div>
          </Link>
        )}

        {!isFounder && (
          <Link
            href="/admin/blog"
            className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400">
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
                {telemetry.postsTotal} total
              </span>
            </div>
            <div className="mt-4 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              {telemetry.postsPublished}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
              DeepMinds Research
            </div>
            <div className="mt-1 text-xs text-[var(--ink-muted)]">
              Published articles &amp; briefs
            </div>
          </Link>
        )}
      </section>

      {/* Executive Analytics Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* R&D Delivery & Solution Lifecycle */}
        {isOps && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 xl:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)]">
                  R&amp;D Delivery Velocity
                </h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Solution lifecycle stages &amp; WorkItem sprint completion
                </p>
              </div>
              <Link
                href="/admin/projects"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                Open R&amp;D OS &rarr;
              </Link>
            </div>

            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <ProgressRing percent={workItemCompletion} label="Done" />
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--ink-muted)]">Backlog</span>
                    <span className="font-bold text-[var(--ink-primary)]">
                      {telemetry.workItemBreakdown.backlog}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--ink-muted)]">In Progress</span>
                    <span className="font-bold text-[var(--accent)]">
                      {telemetry.workItemBreakdown.in_progress}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--ink-muted)]">In Review</span>
                    <span className="font-bold text-amber-500">
                      {telemetry.workItemBreakdown.review}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[var(--ink-muted)]">Completed</span>
                    <span className="font-bold text-emerald-500">
                      {telemetry.workItemBreakdown.done}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Solutions by Lifecycle ({telemetry.projects})
                </div>
                {lifecycleRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-secondary)]">{row.label}</span>
                      <span className="font-semibold text-[var(--ink-primary)]">{row.count}</span>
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

        {/* Revenue Streams (Founder) OR Academy Pulse (Non-founder) */}
        {isFounder ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 xl:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)]">
                  Firm Revenue by Stream
                </h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Total tracked: ${totalRevenue.toLocaleString()} across active firm pillars
                </p>
              </div>
              <Link
                href="/admin/revenue"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                Open Ledger &rarr;
              </Link>
            </div>

            <div className="mt-6 space-y-3.5">
              {revenueStreamRows.map((stream) => (
                <div key={stream.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--ink-secondary)]">{stream.label}</span>
                    <span className="font-bold text-[var(--ink-primary)]">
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
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 xl:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)]">
                  Willfort Academy LMS Pulse
                </h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  Panopto lectures, assignments, and learner completion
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
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <Video className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <div className="mt-2 text-xl font-bold text-[var(--ink-primary)]">
                  {telemetry.lecturesTotal}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">Panopto &amp; Lectures</div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <ClipboardCheck className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <div className="mt-2 text-xl font-bold text-[var(--ink-primary)]">
                  {telemetry.ungradedSubmissions}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">Submissions to Grade</div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Secondary Row: Partner Funnel + Live Feeds */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Partner CRM Funnel + Team/Research summary */}
        {isOps && (
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--ink-primary)]">Partner CRM Funnel</h3>
                <Link
                  href="/admin/leads"
                  className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
                >
                  CRM &rarr;
                </Link>
              </div>
              <div className="space-y-3">
                {funnelRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-secondary)]">{row.label}</span>
                      <span className="font-semibold text-[var(--ink-primary)]">{row.count}</span>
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
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 no-underline transition-colors hover:border-[var(--accent)]"
              >
                <FlaskConical className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <div className="mt-2 text-lg font-bold text-[var(--ink-primary)]">
                  {telemetry.postsPublished}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">Research Live</div>
              </Link>
              <Link
                href={isFounder ? '/admin/team' : '/admin/courses'}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 no-underline transition-colors hover:border-[var(--accent)]"
              >
                <Users className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                <div className="mt-2 text-lg font-bold text-[var(--ink-primary)]">
                  {isFounder ? telemetry.teamMembers : telemetry.enrollmentsCompleted}
                </div>
                <div className="text-xs text-[var(--ink-muted)]">
                  {isFounder ? 'Team Profiles' : 'Certs Earned'}
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* Active R&D Milestones */}
        {isOps && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                Active R&amp;D Milestones
              </h3>
              <Link
                href="/admin/projects"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                Board &rarr;
              </Link>
            </div>

            {openWorkItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-10 text-center">
                <CheckCircle2 className="mb-2 h-6 w-6 text-emerald-500" aria-hidden="true" />
                <p className="text-sm font-medium text-[var(--ink-secondary)]">
                  No open work items
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Create milestones inside Projects &amp; R&amp;D OS.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {openWorkItems.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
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

        {/* Recent Partner CRM Inbox */}
        {isOps && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--ink-primary)]">Partner CRM Inbox</h3>
              <Link
                href="/admin/leads"
                className="text-xs font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                All Leads &rarr;
              </Link>
            </div>
            {recentLeads.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-10 text-center text-xs text-[var(--ink-muted)]">
                No partnership inquiries yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentLeads.map((lead) => (
                  <div
                    key={lead._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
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
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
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
