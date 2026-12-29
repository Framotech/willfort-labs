import type { Metadata } from 'next';
import { Compass, Cpu, FlaskConical, GraduationCap } from 'lucide-react';
import PartnershipsIntakeForm from '@/components/partnerships/PartnershipsIntakeForm';

export const metadata: Metadata = {
  title: 'Partnerships',
  description:
    'Collaborate with Willfort Labs on applied research, custom clinical and enterprise systems, institutional Academy training, and technical advisory.',
};

const ENGAGEMENT_TRACKS = [
  {
    icon: FlaskConical,
    title: 'Research Collaborations',
    summary:
      'Joint scientific studies, clinical AI evaluation protocols, public-health analytics, and open research publications with academic and clinical partners.',
  },
  {
    icon: Cpu,
    title: 'Custom Applied Systems',
    summary:
      'End-to-end architecture and production engineering for healthcare platforms, supply-chain telemetry, IoT workflows, and resilient enterprise software.',
  },
  {
    icon: GraduationCap,
    title: 'Institutional Academy Training',
    summary:
      'Structured upskilling cohorts across Software Development, Cloud/DevOps, AI/ML, IoT, and Technology Enterprises tailored for institutions and teams.',
  },
  {
    icon: Compass,
    title: 'Technical & Systems Advisory',
    summary:
      'Architecture audits, security hardening, CI/CD modernization, and data-platform strategy grounded in real clinical and operational constraints.',
  },
] as const;

export default function PartnershipsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6">
      <header className="max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          Institutional Collaboration
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
          Partner With Willfort Labs
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
          We partner with clinics, research groups, enterprises, and public institutions to design
          rigorous systems, validate evidence, and build lasting engineering capability.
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
