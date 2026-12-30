import type { Metadata } from 'next';
import { Compass, Globe2, GraduationCap, Sparkles } from 'lucide-react';
import PartnershipsIntakeForm from '@/components/partnerships/PartnershipsIntakeForm';

export const metadata: Metadata = {
  title: 'Partnerships',
  description:
    'Collaborate with Willfort on custom digital products, AI solutions, organizational Academy training, and strategic advisory.',
};

const ENGAGEMENT_TRACKS = [
  {
    icon: Sparkles,
    title: 'Custom Digital Products',
    summary:
      'End-to-end web platforms, AI assistants, and everyday software built for reliability, clarity, and real-world scale.',
  },
  {
    icon: Globe2,
    title: 'Enterprise & Public Impact',
    summary:
      'Thoughtfully designed platforms for growing businesses, logistics networks, healthcare services, and public organizations.',
  },
  {
    icon: GraduationCap,
    title: 'Academy & Team Training',
    summary:
      'Structured learning cohorts across AI, technology, data, and modern leadership tailored for schools, universities, and companies.',
  },
  {
    icon: Compass,
    title: 'Strategy & AI Advisory',
    summary:
      'Practical guidance on product direction, digital transformation, and responsible AI adoption grounded in real operations.',
  },
] as const;

export default function PartnershipsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          Partner With Us
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
          Work With Willfort
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
          We partner with businesses, schools, nonprofits, and public organizations to build helpful
          digital products, adopt practical AI, and train teams for the future.
        </p>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
          {ENGAGEMENT_TRACKS.map(({ icon: Icon, title, summary }) => (
            <div
              key={title}
              className="flex flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-tint)] text-[var(--accent)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                {title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {summary}
              </p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-6">
          <PartnershipsIntakeForm />
        </div>
      </div>
    </div>
  );
}
