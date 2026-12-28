'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { type ThemePreference, useTheme } from '@/components/shared/ThemeProvider';

const OPTIONS: readonly {
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}[] = [
  { value: 'light', label: 'Light Editorial theme', Icon: Sun },
  { value: 'dark', label: 'Dark Lab theme', Icon: Moon },
  { value: 'system', label: 'System theme', Icon: Monitor },
];

export default function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { preference, setPreference } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = preference === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={label}
            onClick={() => setPreference(value)}
            className={`inline-flex cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
              compact ? 'h-7 w-7' : 'h-8 w-8'
            } ${
              active
                ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
