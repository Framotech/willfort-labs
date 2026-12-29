'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  DollarSign,
  FlaskConical,
  Inbox,
  Layers,
  ListChecks,
  Users,
} from 'lucide-react';
import type { AppRole } from '@/lib/domain-constants';

export interface DashboardStats {
  projects: number;
  publishedProjects: number;
  openWorkItems: number;
  posts: number;
  courses: number;
  enrollments: number;
  leads: number;
  newLeads: number;
  pendingTestimonials: number;
  teamMembers: number;
  receivedRevenue: number;
  pendingRevenue: number;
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

export default function DashboardClient({
  role,
  stats,
  recentLeads,
  openWorkItems,
}: {
  role: AppRole;
  stats: DashboardStats;
  recentLeads: RecentLeadItem[];
  openWorkItems: WorkItemPreview[];
}) {
  const isFounder = role === 'founder_admin';
  const isOps = role === 'founder_admin' || role === 'team_member';

  const kpiCards = [
    {
      label: 'Solutions & R&D',
      value: String(stats.projects),
      sub: `${stats.publishedProjects} live on /solutions`,
      href: '/admin/projects',
      Icon: Layers,
      show: isOps,
    },
    {
      label: 'Open Milestones',
      value: String(stats.openWorkItems),
      sub: 'Active R&D work items',
      href: '/admin/projects',
      Icon: ListChecks,
      show: isOps,
    },
    {
      label: 'DeepMinds Research',
      value: String(stats.posts),
      sub: 'Published publications',
      href: '/admin/blog',
      Icon: FlaskConical,
      show: true,
    },
    {
      label: 'Academy LMS',
      value: `${stats.enrollments}`,
      sub: `${stats.courses} live tracks & courses`,
      href: '/admin/courses',
      Icon: BookOpen,
      show: true,
    },
    {
      label: 'Partner Pipeline',
      value: String(stats.leads),
      sub: `${stats.newLeads} unread inquiries`,
      href: '/admin/leads',
      Icon: Inbox,
      show: isOps,
    },
    {
      label: 'Firm Revenue',
      value: `$${stats.receivedRevenue.toLocaleString()}`,
      sub: `$${stats.pendingRevenue.toLocaleString()} pending`,
      href: '/admin/revenue',
      Icon: DollarSign,
      show: isFounder,
    },
    {
      label: 'Team Roster',
      value: String(stats.teamMembers),
      sub: `${stats.pendingTestimonials} reviews pending`,
      href: '/admin/team',
      Icon: Users,
      show: isFounder,
    },
  ].filter((c) => c.show);

  const quickActions = [
    { label: 'Register Solution / Milestone', href: '/admin/projects', show: isOps },
    { label: 'Publish Research Brief', href: '/admin/blog', show: true },
    { label: 'Manage Academy Courses & LMS', href: '/admin/courses', show: true },
    { label: 'Triage Partner CRM Leads', href: '/admin/leads', show: isOps },
    { label: 'Schedule Lab Event', href: '/admin/events', show: true },
    { label: 'Manage Team & RBAC', href: '/admin/team', show: isFounder },
    { label: 'Record Revenue Entry', href: '/admin/revenue', show: isFounder },
  ].filter((a) => a.show);

  const priorityTone: Record<string, string> = {
    critical: 'bg-red-500/15 text-red-500 border-red-500/30',
    high: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    medium: 'bg-[var(--accent-tint)] text-[var(--accent)] border-[var(--border-green)]',
    low: 'bg-[var(--bg-surface)] text-[var(--ink-muted)] border-[var(--border-subtle)]',
  };

  return (
    <div className="space-y-6 p-6 lg:p-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map(({ label, value, sub, href, Icon }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 no-underline transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-tint)] text-[var(--accent)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[var(--ink-muted)] uppercase">
                Live
              </span>
            </div>
            <div className="font-mono text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              {value}
            </div>
            <div className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">{label}</div>
            <div className="mt-0.5 text-xs text-[var(--ink-muted)]">{sub}</div>
          </Link>
        ))}
      </div>

      {/* Main operational panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
          <div className="mb-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
            Quick Operations
          </div>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--ink-primary)]"
              >
                <span>{action.label}</span>
                <ArrowRight className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        {/* Open R&D Work Items */}
        {isOps && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                Active R&amp;D Milestones
              </div>
              <Link
                href="/admin/projects"
                className="font-mono text-[11px] font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                Board &rarr;
              </Link>
            </div>
            {openWorkItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-8 text-center">
                <CheckCircle2 className="mb-2 h-6 w-6 text-emerald-500" aria-hidden="true" />
                <p className="text-sm font-medium text-[var(--ink-secondary)]">
                  No open work items
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Add milestones inside Projects &amp; R&amp;D OS.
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
                        className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                          priorityTone[item.priority] ?? priorityTone.medium
                        }`}
                      >
                        {item.priority}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 font-mono text-[10px] text-[var(--ink-muted)] uppercase">
                      <span>{item.type}</span>
                      <span>&middot;</span>
                      <span>{item.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Recent Partner Inquiries */}
        {isOps && (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                Partner CRM Inbox
              </div>
              <Link
                href="/admin/leads"
                className="font-mono text-[11px] font-semibold text-[var(--accent)] no-underline hover:underline"
              >
                All Leads &rarr;
              </Link>
            </div>
            {recentLeads.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-8 text-center font-mono text-xs text-[var(--ink-muted)]">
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
                            &middot; {lead.organization}
                          </span>
                        ) : null}
                      </div>
                      <div className="truncate text-xs text-[var(--ink-muted)]">
                        {lead.subject || lead.email}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                          lead.status === 'new'
                            ? 'bg-[var(--accent-tint)] text-[var(--accent)]'
                            : 'bg-[var(--bg-elevated)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {lead.stage || lead.status}
                      </span>
                      {lead.inquiryType && (
                        <span className="font-mono text-[9px] text-[var(--ink-muted)] uppercase">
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
      </div>
    </div>
  );
}
