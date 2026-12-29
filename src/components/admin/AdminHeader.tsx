import AdminCommandPalette from '@/components/admin/AdminCommandPalette';
import ThemeSwitcher from '@/components/shared/ThemeSwitcher';

export default function AdminHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 px-6 py-4 backdrop-blur-md lg:px-8">
      <div className="min-w-0">
        <div className="mb-0.5 flex items-center gap-2 text-[11px] font-semibold tracking-wide text-[var(--accent)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>DevOS Pro · Willfort Labs</span>
        </div>
        <h1 className="truncate text-xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 text-sm text-[var(--ink-muted)]">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2.5">
        <AdminCommandPalette />
        <ThemeSwitcher compact />
        {action && <div>{action}</div>}
      </div>
    </header>
  );
}
