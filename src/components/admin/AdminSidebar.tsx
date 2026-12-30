'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton, useUser } from '@clerk/nextjs';
import {
  Activity,
  BookOpen,
  Briefcase,
  CalendarDays,
  DollarSign,
  ExternalLink,
  FileText,
  GraduationCap,
  Inbox,
  Layers,
  LayoutDashboard,
  Menu,
  Newspaper,
  Palette,
  Settings,
  Sparkles,
  Star,
  Users,
  Video,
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
    label: 'Overview',
    items: [
      {
        label: 'Dashboard',
        href: '/admin/dashboard',
        Icon: LayoutDashboard,
        roles: ALL_STAFF,
      },
    ],
  },
  {
    label: 'Products & Content',
    items: [
      { label: 'Products', href: '/admin/projects', Icon: Layers, roles: OPS_ONLY },
      { label: 'Stories & Insights', href: '/admin/blog', Icon: Newspaper, roles: ALL_STAFF },
      { label: 'Media Studio', href: '/admin/studio', Icon: Palette, roles: OPS_ONLY },
      { label: 'Videos', href: '/admin/videos', Icon: Video, roles: ALL_STAFF },
      { label: 'Events', href: '/admin/events', Icon: CalendarDays, roles: ALL_STAFF },
    ],
  },
  {
    label: 'Willfort Academy',
    items: [
      { label: 'Courses & Students', href: '/admin/courses', Icon: BookOpen, roles: ALL_STAFF },
      { label: 'Reviews', href: '/admin/testimonials', Icon: Star, roles: OPS_ONLY },
    ],
  },
  {
    label: 'Business',
    items: [
      { label: 'Inquiries', href: '/admin/leads', Icon: Inbox, roles: OPS_ONLY },
      { label: 'Finance', href: '/admin/revenue', Icon: DollarSign, roles: FOUNDER_ONLY },
    ],
  },
  {
    label: 'Company',
    items: [
      { label: 'Team', href: '/admin/team', Icon: Users, roles: FOUNDER_ONLY },
      { label: 'Expertise', href: '/admin/skills', Icon: Sparkles, roles: OPS_ONLY },
      { label: 'Experience', href: '/admin/experience', Icon: Briefcase, roles: OPS_ONLY },
      { label: 'Profile & Bio', href: '/admin/cv-builder', Icon: FileText, roles: FOUNDER_ONLY },
      { label: 'Settings', href: '/admin/settings', Icon: Settings, roles: FOUNDER_ONLY },
    ],
  },
];

const ROLE_LABELS: Record<AppRole, string> = {
  founder_admin: 'Founder',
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
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--accent-tint)]">
            <Image
              src="/icon.png"
              alt="Willfort"
              fill
              sizes="36px"
              className="object-contain p-1"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--ink-primary)]">
              <span>Pulse</span>
              <Activity className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            </div>
            <div className="text-[11px] font-medium text-[var(--ink-muted)]">by Willfort</div>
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

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Willfort Pulse navigation">
        {visibleGroups.map((group) => (
          <div key={group.label} className="mb-5">
            <div className="px-3 pb-1.5 text-[11px] font-semibold tracking-wide text-[var(--ink-muted)]">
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
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium no-underline transition-colors ${
                      active
                        ? 'bg-[var(--accent-tint)] font-semibold text-[var(--accent)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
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

        {/* Quick Links */}
        <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
          <div className="px-3 pb-1.5 text-[11px] font-semibold tracking-wide text-[var(--ink-muted)]">
            Switch View
          </div>
          <div className="space-y-0.5">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[var(--ink-muted)] no-underline transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Visit Willfort
            </Link>
            <Link
              href="/academy/portal"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-[var(--ink-muted)] no-underline transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Student Portal
            </Link>
          </div>
        </div>
      </nav>

      {/* Account */}
      <div className="flex items-center gap-3 border-t border-[var(--border-subtle)] px-5 py-3.5">
        <UserButton />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-[var(--ink-primary)]">
            {user?.fullName ||
              `${user?.firstName ?? 'Francis'} ${user?.lastName ?? 'Amoako'}`.trim()}
          </div>
          <div className="text-xs font-medium text-[var(--accent)]">{ROLE_LABELS[role]}</div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        aria-label="Open Willfort Pulse navigation"
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-5 left-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-lg lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[268px] border-r border-[var(--border-subtle)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      <aside className="fixed top-0 bottom-0 left-0 z-40 hidden w-[268px] border-r border-[var(--border-subtle)] lg:block">
        {sidebarContent}
      </aside>
    </>
  );
}
