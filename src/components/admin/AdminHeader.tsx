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
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-6 py-4 backdrop-blur-md lg:px-8">
      <div className="min-w-0">
        <div className="mb-1 flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Willfort Pulse</span>
        </div>
        <h1 className="truncate font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2.5">
        <AdminCommandPalette />
        <ThemeSwitcher compact />
        {action && <div>{action}</div>}
      </div>
    </header>
  );
}
