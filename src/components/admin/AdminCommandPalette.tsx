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
  GraduationCap,
  Inbox,
  Layers,
  LayoutDashboard,
  Newspaper,
  Palette,
  Search,
  Settings,
  Sparkles,
  Star,
  Users,
  Video,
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
    label: 'Dashboard',
    section: 'Overview',
    href: '/admin/dashboard',
    keywords: 'home overview pulse analytics summary',
    Icon: LayoutDashboard,
  },
  {
    label: 'Products',
    section: 'Products & Content',
    href: '/admin/projects',
    keywords: 'solutions builds milestones tasks board',
    Icon: Layers,
  },
  {
    label: 'Media Studio',
    section: 'Products & Content',
    href: '/admin/studio',
    keywords: 'design graphics ui branding motion portfolio gallery showcase',
    Icon: Palette,
  },
  {
    label: 'Courses & Students',
    section: 'Willfort Academy',
    href: '/admin/courses',
    keywords: 'academy courses panopto lectures assignments grading students',
    Icon: BookOpen,
  },
  {
    label: 'Videos',
    section: 'Products & Content',
    href: '/admin/videos',
    keywords: 'youtube videos tutorials recordings',
    Icon: Video,
  },
  {
    label: 'Stories & Insights',
    section: 'Products & Content',
    href: '/admin/blog',
    keywords: 'articles stories research posts blog publishing',
    Icon: Newspaper,
  },
  {
    label: 'Events',
    section: 'Products & Content',
    href: '/admin/events',
    keywords: 'workshops sessions live events',
    Icon: CalendarDays,
  },
  {
    label: 'Inquiries',
    section: 'Business',
    href: '/admin/leads',
    keywords: 'leads messages inbox partnerships clients',
    Icon: Inbox,
  },
  {
    label: 'Finance',
    section: 'Business',
    href: '/admin/revenue',
    keywords: 'revenue billing invoices payments income',
    Icon: DollarSign,
  },
  {
    label: 'Team',
    section: 'Company',
    href: '/admin/team',
    keywords: 'staff roles members leadership about',
    Icon: Users,
  },
  {
    label: 'Reviews',
    section: 'Willfort Academy',
    href: '/admin/testimonials',
    keywords: 'testimonials approvals feedback',
    Icon: Star,
  },
  {
    label: 'Expertise',
    section: 'Company',
    href: '/admin/skills',
    keywords: 'skills capabilities expertise',
    Icon: Sparkles,
  },
  {
    label: 'Experience',
    section: 'Company',
    href: '/admin/experience',
    keywords: 'career history timeline',
    Icon: Briefcase,
  },
  {
    label: 'Profile & Bio',
    section: 'Company',
    href: '/admin/cv-builder',
    keywords: 'resume cv founder profile',
    Icon: FileText,
  },
  {
    label: 'Settings',
    section: 'Company',
    href: '/admin/settings',
    keywords: 'preferences theme links branding website',
    Icon: Settings,
  },
  {
    label: 'Student Portal',
    section: 'Switch View',
    href: '/academy/portal',
    keywords: 'student dashboard canvas academy',
    Icon: GraduationCap,
  },
  {
    label: 'Visit Willfort',
    section: 'Switch View',
    href: '/',
    keywords: 'willfort homepage public website',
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
        <span className="hidden sm:inline">Search Pulse...</span>
        <kbd className="hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--ink-muted)] md:inline">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Search Willfort Pulse"
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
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
                placeholder="Jump to Products, Academy, Media Studio, Inquiries, Finance..."
                className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-surface)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2.5">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--ink-muted)]">
                  No matching pages found.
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
                      className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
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
