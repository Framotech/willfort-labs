'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton, useUser } from '@clerk/nextjs';
import {
  BookOpen,
  Briefcase,
  CalendarDays,
  DollarSign,
  ExternalLink,
  FileText,
  FlaskConical,
  GraduationCap,
  Inbox,
  Layers,
  LayoutDashboard,
  Menu,
  Palette,
  Settings,
  Star,
  Users,
  Video,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { AppRole } from '@/lib/domain-constants';

interface NavItem {
  label: string;
  href: string;
  Icon: LucideIcon;
  roles: readonly AppRole[];
}

interface NavGroup {
  label: string;
  items: readonly NavItem[];
}

const ALL_STAFF: readonly AppRole[] = ['founder_admin', 'team_member', 'instructor'];
const OPS_ONLY: readonly AppRole[] = ['founder_admin', 'team_member'];
const FOUNDER_ONLY: readonly AppRole[] = ['founder_admin'];

const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: 'Command',
    items: [
      {
        label: 'Command Center',
        href: '/admin/dashboard',
        Icon: LayoutDashboard,
        roles: ALL_STAFF,
      },
    ],
  },
  {
    label: 'R&D & Solutions',
    items: [
      { label: 'Projects & R&D OS', href: '/admin/projects', Icon: Layers, roles: OPS_ONLY },
      { label: 'Research & Posts', href: '/admin/blog', Icon: FlaskConical, roles: ALL_STAFF },
      { label: 'Studio Showcase', href: '/admin/studio', Icon: Palette, roles: OPS_ONLY },
      { label: 'Events & Labs', href: '/admin/events', Icon: CalendarDays, roles: ALL_STAFF },
    ],
  },
  {
    label: 'Willfort Academy OS',
    items: [
      { label: 'Courses & LMS', href: '/admin/courses', Icon: BookOpen, roles: ALL_STAFF },
      { label: 'Video Library', href: '/admin/videos', Icon: Video, roles: ALL_STAFF },
    ],
  },
  {
    label: 'Firm Operations',
    items: [
      { label: 'Partner CRM', href: '/admin/leads', Icon: Inbox, roles: OPS_ONLY },
      { label: 'Revenue OS', href: '/admin/revenue', Icon: DollarSign, roles: FOUNDER_ONLY },
      { label: 'Team & RBAC', href: '/admin/team', Icon: Users, roles: FOUNDER_ONLY },
      { label: 'Testimonials', href: '/admin/testimonials', Icon: Star, roles: OPS_ONLY },
      { label: 'Capabilities', href: '/admin/skills', Icon: Wrench, roles: OPS_ONLY },
      { label: 'Track Record', href: '/admin/experience', Icon: Briefcase, roles: OPS_ONLY },
      { label: 'Founder Dossier', href: '/admin/cv-builder', Icon: FileText, roles: FOUNDER_ONLY },
      { label: 'Firm Settings', href: '/admin/settings', Icon: Settings, roles: FOUNDER_ONLY },
    ],
  },
];

const ROLE_LABELS: Record<AppRole, string> = {
  founder_admin: 'Founder Admin',
  team_member: 'Team Member',
  instructor: 'Instructor',
  student: 'Student',
};

export default function AdminSidebar({ role = 'founder_admin' }: { role?: AppRole }) {
  const pathname = usePathname();
  const { user } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[var(--bg-elevated)]">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
        <Link href="/admin/dashboard" className="flex items-center gap-3 no-underline">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] font-mono text-xs font-bold tracking-tight text-white shadow-xs">
            WL
          </div>
          <div>
            <div className="font-mono text-sm font-bold tracking-tight text-[var(--ink-primary)]">
              DevOS <span className="text-[var(--accent)]">Pro</span>
            </div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
              Willfort Labs OS
            </div>
          </div>
        </Link>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* System status */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-2.5 font-mono text-[10px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
          Systems Operational
        </span>
        <span className="rounded bg-[var(--accent-tint)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--accent)]">
          v2
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="DevOS Pro navigation">
        {visibleGroups.map((group) => (
          <div key={group.label} className="mb-5">
            <div className="px-3 pb-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map(({ label, href, Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors ${
                      active
                        ? 'border border-[var(--border-green)] bg-[var(--accent-tint)] text-[var(--accent)]'
                        : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {/* Quick surface switches */}
        <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
          <div className="px-3 pb-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--ink-muted)] uppercase">
            Surfaces
          </div>
          <div className="space-y-0.5">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--ink-muted)] no-underline transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Willfort Labs Public
            </Link>
            <Link
              href="/academy/portal"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--ink-muted)] no-underline transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Student LMS Portal
            </Link>
          </div>
        </div>
      </nav>

      {/* Operator profile */}
      <div className="flex items-center gap-3 border-t border-[var(--border-subtle)] px-5 py-3.5">
        <UserButton />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-[var(--ink-primary)]">
            {user?.fullName ||
              `${user?.firstName ?? 'Francis'} ${user?.lastName ?? 'Amoako'}`.trim()}
          </div>
          <div className="font-mono text-[10px] tracking-[0.1em] text-[var(--accent)] uppercase">
            {ROLE_LABELS[role]}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <button
        type="button"
        aria-label="Open DevOS Pro navigation"
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-5 left-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-lg lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[268px] border-r border-[var(--border-subtle)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop fixed sidebar */}
      <aside className="fixed top-0 bottom-0 left-0 z-40 hidden w-[268px] border-r border-[var(--border-subtle)] lg:block">
        {sidebarContent}
      </aside>
    </>
  );
}
