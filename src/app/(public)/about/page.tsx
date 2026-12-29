import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ExternalLink, FileText } from 'lucide-react';
import connectDB from '@/lib/db';
import { sanitizeExternalHref } from '@/lib/schemas';
import TeamMember from '@/models/TeamMember';

export const metadata: Metadata = {
  title: 'About',
  description:
    'The mission, multidisciplinary DNA, and leadership behind Willfort Labs — combining clinical practice, health data science, supply-chain operations, and systems engineering.',
};

interface PublicTeamMember {
  id: string;
  name: string;
  title: string;
  bio: string;
  specialties: string[];
  avatar: string;
  linkedin: string | null;
  github: string | null;
}

const DISCIPLINES = [
  {
    code: '01',
    title: 'Clinical Practice (PA)',
    detail:
      'Direct bedside intuition ensuring every health and scientific workflow respects real clinical urgency, safety, and cognitive load.',
  },
  {
    code: '02',
    title: 'Health Data Science',
    detail:
      'Statistical rigor, predictive modeling, and evidence-led validation turning fragmented real-world records into dependable decisions.',
  },
  {
    code: '03',
    title: 'MBTM Supply Chain & Operations',
    detail:
      'Business technology management and logistics discipline so software solves operational bottlenecks across clinics and enterprises.',
  },
  {
    code: '04',
    title: 'Software & Systems Engineering',
    detail:
      'Security-first architecture, cloud-native delivery, automated CI/CD, and durable full-stack platforms built for long-term scale.',
  },
] as const;

const FALLBACK_TEAM: readonly PublicTeamMember[] = [
  {
    id: 'founder-francis-amoako',
    name: 'Francis Amoako',
    title: 'Founder & Principal Systems Architect',
    bio: 'Physician Assistant, Health Data Scientist, MBTM Supply Chain strategist, and Full-Stack Systems Engineer leading Willfort Labs, DeepMinds research, and Willfort Academy.',
    specialties: [
      'Clinical Practice (PA)',
      'Health Data Science',
      'Supply Chain & MBTM',
      'Systems & DevOps Engineering',
    ],
    avatar: '',
    linkedin: 'https://www.linkedin.com/in/francisamoako',
    github: 'https://github.com/Framotech',
  },
];

async function getTeamMembers(): Promise<readonly PublicTeamMember[]> {
  if (!process.env.MONGODB_URI) return FALLBACK_TEAM;
  try {
    await connectDB();
    const rows = await TeamMember.find({ showOnAbout: true })
      .sort({ order: 1, createdAt: 1 })
      .limit(50)
      .lean<
        {
          _id: unknown;
          name?: string;
          title?: string;
          bio?: string;
          specialties?: string[];
          avatar?: string;
          linkedin?: string;
          github?: string;
        }[]
      >();

    if (!rows.length) return FALLBACK_TEAM;

    return rows.map((row) => ({
      id: String(row._id),
      name: row.name || 'Willfort Labs Member',
      title: row.title || 'Research & Engineering',
      bio: row.bio || '',
      specialties: Array.isArray(row.specialties) ? row.specialties : [],
      avatar: row.avatar || '',
      linkedin: sanitizeExternalHref(row.linkedin),
      github: sanitizeExternalHref(row.github),
    }));
  } catch {
    return FALLBACK_TEAM;
  }
}

export default async function AboutPage() {
  const team = await getTeamMembers();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6">
      <header className="max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          About Willfort Labs
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
          An Applied Research &amp; Systems Engineering Firm
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg">
          Willfort Labs operates at the intersection of clinical reality, scientific discovery,
          enterprise operations, and software engineering — researching, prototyping, and shipping
          high-impact technology systems alongside structured technical education through Willfort
          Academy.
        </p>
      </header>

      <section aria-label="Multidisciplinary DNA" className="mt-14">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          Multidisciplinary Unfair Advantage
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DISCIPLINES.map((item) => (
            <div
              key={item.code}
              className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6"
            >
              <span className="font-mono text-xs font-bold text-[var(--accent)]">{item.code}</span>
              <h3 className="mt-3 text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Leadership and Team" className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Leadership &amp; Team
            </h2>
            <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
              Builders, Clinicians &amp; Applied Researchers
            </p>
          </div>

          <Link
            href="/cv"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>View Founder Dossier</span>
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <article
              key={member.id}
              className="flex flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6"
            >
              <div className="flex items-center gap-4">
                {member.avatar ? (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
                    <Image
                      src={member.avatar}
                      alt={member.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-tint)] font-mono text-lg font-bold text-[var(--accent)]">
                    {member.name
                      .split(' ')
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-[var(--ink-primary)]">{member.name}</h3>
                  <p className="text-xs font-medium text-[var(--accent)]">{member.title}</p>
                </div>
              </div>

              {member.bio && (
                <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {member.bio}
                </p>
              )}

              {member.specialties.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {member.specialties.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-md bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-muted)]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              )}

              {(member.linkedin || member.github) && (
                <div className="mt-auto flex items-center gap-4 border-t border-[var(--border-subtle)] pt-4 text-xs font-semibold">
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--accent)] no-underline hover:underline"
                    >
                      <span>LinkedIn</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                  {member.github && (
                    <a
                      href={member.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-8 sm:flex-row sm:items-center sm:p-10">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            Work With Us
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            Explore our applied systems or initiate a research collaboration.
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/partnerships"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white no-underline hover:bg-[var(--accent-hover)]"
          >
            <span>Partnerships</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/solutions"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--accent)]"
          >
            <span>Explore Solutions</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
