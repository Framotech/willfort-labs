'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeSwitcher from '@/components/shared/ThemeSwitcher';
import BrandLogo from '@/components/ui/BrandLogo';
import { NAV_LINKS } from '@/data/landing';

function UserOutlineIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenPath(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const academyActive = pathname.startsWith('/academy');

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 print:hidden ${
        scrolled || mobileOpen
          ? 'border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="flex h-[72px] w-full items-center justify-between px-4 sm:px-6 md:px-10">
        <BrandLogo priority onClick={() => setOpenPath(null)} />

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[15px] tracking-[-0.01em] no-underline transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] md:text-base ${
                  active
                    ? 'font-semibold text-[var(--accent)]'
                    : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="ml-1 flex items-center gap-2.5">
            <ThemeSwitcher compact />
            <Link
              href="/academy/portal"
              aria-label="Academy Student Portal"
              className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-sm font-medium no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                academyActive
                  ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
            >
              <UserOutlineIcon />
              <span>Student Portal</span>
            </Link>
          </div>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeSwitcher compact />
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--ink-primary)] transition-colors duration-150 hover:bg-[var(--bg-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-4 shadow-lg sm:px-6 sm:py-5 md:hidden"
        >
          <ul className="flex list-none flex-col divide-y divide-[var(--border-subtle)]">
            {NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpenPath(null)}
                    className={`flex min-h-[44px] items-center py-2.5 text-lg tracking-[-0.01em] no-underline transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      active
                        ? 'font-semibold text-[var(--accent)]'
                        : 'font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
            <Link
              href="/academy/portal"
              onClick={() => setOpenPath(null)}
              aria-label="Academy Student Portal"
              className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg py-2 text-lg font-medium no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                academyActive
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-surface)] text-current">
                <UserOutlineIcon />
              </span>
              Student Portal
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
