'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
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
  Palette,
  Search,
  Settings,
  Star,
  Users,
  Video,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';

interface CommandTarget {
  label: string;
  section: string;
  href: string;
  keywords: string;
  Icon: LucideIcon;
}

const COMMAND_TARGETS: readonly CommandTarget[] = [
  {
    label: 'Command Center',
    section: 'Overview',
    href: '/admin/dashboard',
    keywords: 'home dashboard kpi overview analytics',
    Icon: LayoutDashboard,
  },
  {
    label: 'Projects & R&D OS',
    section: 'R&D & Solutions',
    href: '/admin/projects',
    keywords: 'solutions builds milestones kanban work items',
    Icon: Layers,
  },
  {
    label: 'Admin Studio Showcase',
    section: 'Creative & Visuals',
    href: '/admin/studio',
    keywords: 'design graphics ui branding motion portfolio gallery',
    Icon: Palette,
  },
  {
    label: 'Academy Command Centre',
    section: 'Willfort Academy',
    href: '/admin/courses',
    keywords: 'courses panopto lectures assignments grading students canvas lms',
    Icon: BookOpen,
  },
  {
    label: 'Video Library',
    section: 'Willfort Academy',
    href: '/admin/videos',
    keywords: 'youtube videos tutorials recordings',
    Icon: Video,
  },
  {
    label: 'Research & Publishing',
    section: 'DeepMinds',
    href: '/admin/blog',
    keywords: 'articles papers research posts blog deepminds',
    Icon: FlaskConical,
  },
  {
    label: 'Events & Labs',
    section: 'Community',
    href: '/admin/events',
    keywords: 'workshops hackathons live events sessions',
    Icon: CalendarDays,
  },
  {
    label: 'Partner CRM',
    section: 'Firm Operations',
    href: '/admin/leads',
    keywords: 'leads inquiries inbox deals partnerships clients',
    Icon: Inbox,
  },
  {
    label: 'Revenue OS',
    section: 'Firm Operations',
    href: '/admin/revenue',
    keywords: 'finance billing invoices payments income ledger',
    Icon: DollarSign,
  },
  {
    label: 'Team & RBAC Roster',
    section: 'Firm Operations',
    href: '/admin/team',
    keywords: 'staff roles members leadership about',
    Icon: Users,
  },
  {
    label: 'Testimonials',
    section: 'Social Proof',
    href: '/admin/testimonials',
    keywords: 'reviews approvals feedback',
    Icon: Star,
  },
  {
    label: 'Capabilities & Skills',
    section: 'Firm Profile',
    href: '/admin/skills',
    keywords: 'skills capabilities expertise',
    Icon: Wrench,
  },
  {
    label: 'Track Record',
    section: 'Firm Profile',
    href: '/admin/experience',
    keywords: 'experience history timeline',
    Icon: Briefcase,
  },
  {
    label: 'Founder Dossier (CV)',
    section: 'Firm Profile',
    href: '/admin/cv-builder',
    keywords: 'resume cv dossier builder',
    Icon: FileText,
  },
  {
    label: 'Firm Settings',
    section: 'System',
    href: '/admin/settings',
    keywords: 'config theme seo links branding flags',
    Icon: Settings,
  },
  {
    label: 'Student Canvas Portal',
    section: 'Surfaces',
    href: '/academy/portal',
    keywords: 'student dashboard lms canvas',
    Icon: GraduationCap,
  },
  {
    label: 'Public Website',
    section: 'Surfaces',
    href: '/',
    keywords: 'willfort labs homepage public front',
    Icon: ExternalLink,
  },
];

export default function AdminCommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_TARGETS;
    return COMMAND_TARGETS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [query]);

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
        setQuery('');
        setActiveIndex(0);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateTo = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setQuery('');
          setActiveIndex(0);
        }}
        className="inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-xs font-medium text-[var(--ink-muted)] shadow-2xs transition-colors hover:border-[var(--accent)] hover:text-[var(--ink-primary)]"
      >
        <Search className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
        <span className="hidden sm:inline">Quick jump...</span>
        <kbd className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] md:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-label="DevOS Pro Command Palette"
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      filtered.length > 0 ? (prev + 1) % filtered.length : 0,
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((prev) =>
                      filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
                    );
                  } else if (e.key === 'Enter' && filtered[safeIndex]) {
                    e.preventDefault();
                    navigateTo(filtered[safeIndex].href);
                  }
                }}
                placeholder="Jump to Studio, Academy, Panopto, Projects, CRM, Revenue..."
                className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close quick jump"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-xs text-[var(--ink-muted)]">
                  No matching DevOS Pro module found.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const active = idx === safeIndex;
                  const Icon = item.Icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(item.href)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? 'bg-[var(--accent-tint)] text-[var(--accent)]'
                          : 'text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          <span className="block text-sm font-semibold">{item.label}</span>
                          <span className="block text-[11px] text-[var(--ink-muted)]">
                            {item.section}
                          </span>
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
