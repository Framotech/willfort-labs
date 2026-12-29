import type { Metadata } from 'next';
import SolutionsCatalogClient, {
  type SolutionSummary,
} from '@/components/solutions/SolutionsCatalogClient';
import connectDB from '@/lib/db';
import {
  LIFECYCLE_STAGES,
  SOLUTION_DOMAINS,
  type LifecycleStage,
  type SolutionDomain,
} from '@/lib/domain-constants';
import { sanitizeExternalHref } from '@/lib/schemas';
import Project from '@/models/Project';

export const metadata: Metadata = {
  title: 'Solutions',
  description:
    'Applied software systems, clinical intelligence tools, supply-chain platforms, and production engineering case studies built by Willfort Labs.',
};

interface RawProjectRecord {
  _id: unknown;
  name?: string;
  slug?: string;
  image?: string;
  description?: string;
  domain?: string;
  lifecycleStage?: string;
  division?: string;
  partnerName?: string;
  metrics?: string[];
  techStack?: string[];
  liveLink?: string;
  githubLink?: string;
  featured?: boolean;
}

const FALLBACK_SOLUTIONS: readonly SolutionSummary[] = [
  {
    id: 'fallback-clinical-cds',
    name: 'Clinical Decision & Triage Engine',
    slug: 'clinical-decision-triage',
    image: '',
    description:
      'Structured consultation assistant combining bedside clinical workflows with early-warning risk stratification to help care teams act earlier.',
    domain: 'Health & Clinical',
    lifecycleStage: 'pilot',
    division: 'Clinical Intelligence',
    partnerName: 'Clinical Pilot Network',
    metrics: ['Zero-friction intake', 'Role-isolated audit trail'],
    techStack: ['Next.js', 'TypeScript', 'Python', 'PostgreSQL'],
    liveLink: null,
    githubLink: null,
    featured: true,
  },
  {
    id: 'fallback-supply-chain',
    name: 'Healthcare Supply-Chain Telemetry',
    slug: 'healthcare-supply-chain-telemetry',
    image: '',
    description:
      'Demand forecasting and cold-chain operational visibility platform designed to prevent essential medicine stockouts across regional clinics.',
    domain: 'Supply Chain',
    lifecycleStage: 'prototype',
    division: 'Operations Engineering',
    partnerName: 'Willfort Applied R&D',
    metrics: ['Real-time reorder signals', 'Multi-site inventory sync'],
    techStack: ['TypeScript', 'Node.js', 'MongoDB', 'IoT Sensors'],
    liveLink: null,
    githubLink: null,
    featured: true,
  },
  {
    id: 'fallback-devos-pro',
    name: 'DevOS Pro — Institutional Firm OS',
    slug: 'devos-pro-platform',
    image: '',
    description:
      'Unified multi-role operating system connecting applied R&D delivery, DeepMinds research publishing, Willfort Academy LMS, and partner CRM.',
    domain: 'Enterprise Systems',
    lifecycleStage: 'production',
    division: 'Systems Engineering',
    partnerName: 'Willfort Labs',
    metrics: ['4-tier Clerk RBAC', 'Zero-downtime CI/CD'],
    techStack: ['Next.js 16', 'React 19', 'MongoDB', 'Clerk', 'Tailwind v4'],
    liveLink: 'https://willfortlabs.com',
    githubLink: 'https://github.com/Framotech/willfort-labs',
    featured: true,
  },
];

function resolveDomain(value?: string): SolutionDomain {
  return (SOLUTION_DOMAINS as readonly string[]).includes(value ?? '')
    ? (value as SolutionDomain)
    : 'Enterprise Systems';
}

function resolveStage(value?: string): LifecycleStage {
  return (LIFECYCLE_STAGES as readonly string[]).includes(value ?? '')
    ? (value as LifecycleStage)
    : 'production';
}

async function getPublishedSolutions(): Promise<readonly SolutionSummary[]> {
  if (!process.env.MONGODB_URI) return FALLBACK_SOLUTIONS;

  try {
    await connectDB();
    const rows = await Project.find({ published: true })
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .limit(100)
      .lean<RawProjectRecord[]>();

    if (!rows.length) return FALLBACK_SOLUTIONS;

    return rows.map((row) => ({
      id: String(row._id),
      name: row.name || 'Untitled Solution',
      slug: row.slug || String(row._id),
      image: row.image || '',
      description: row.description || '',
      domain: resolveDomain(row.domain),
      lifecycleStage: resolveStage(row.lifecycleStage),
      division: row.division || 'Applied Systems',
      partnerName: row.partnerName || '',
      metrics: Array.isArray(row.metrics) ? row.metrics : [],
      techStack: Array.isArray(row.techStack) ? row.techStack : [],
      liveLink: sanitizeExternalHref(row.liveLink),
      githubLink: sanitizeExternalHref(row.githubLink),
      featured: Boolean(row.featured),
    }));
  } catch {
    return FALLBACK_SOLUTIONS;
  }
}

export default async function SolutionsPage() {
  const solutions = await getPublishedSolutions();
  return <SolutionsCatalogClient solutions={solutions} />;
}
