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
      <div>
        <div className="mb-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-[var(--ink-muted)] uppercase">
          DevOS Pro · Willfort Labs Control Room
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-2xl">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 text-sm text-[var(--ink-muted)]">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <ThemeSwitcher compact />
        {action && <div>{action}</div>}
      </div>
    </header>
  );
}
