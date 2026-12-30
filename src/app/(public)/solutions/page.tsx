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
  title: 'Products & Solutions',
  description:
    'Helpful digital products, practical AI tools, business platforms, and real-world case studies built by Willfort.',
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
    id: 'fallback-willfort-os',
    name: 'Willfort Workspace — Unified Operations Platform',
    slug: 'willfort-workspace-platform',
    image: '',
    description:
      'All-in-one digital workspace bringing together project delivery, publishing, Willfort Academy courses, and partner management in one calm experience.',
    domain: 'Enterprise Systems',
    lifecycleStage: 'production',
    division: 'Platforms',
    partnerName: 'Willfort',
    metrics: ['Unified team workflows', 'Fast cloud experience'],
    techStack: ['Web Platform', 'Cloud Sync', 'Analytics', 'Role Access'],
    liveLink: 'https://willfortlabs.com',
    githubLink: null,
    featured: true,
  },
  {
    id: 'fallback-supply-chain',
    name: 'Smart Supply & Operations Intelligence',
    slug: 'smart-supply-operations',
    image: '',
    description:
      'Demand forecasting and real-time inventory visibility helping growing organizations keep essential goods moving smoothly across locations.',
    domain: 'Supply Chain',
    lifecycleStage: 'prototype',
    division: 'Business Tools',
    partnerName: 'Willfort Products',
    metrics: ['Real-time reorder signals', 'Multi-site visibility'],
    techStack: ['Forecasting', 'Live Alerts', 'Cloud Dashboard'],
    liveLink: null,
    githubLink: null,
    featured: true,
  },
  {
    id: 'fallback-care-assistant',
    name: 'CareFlow — Health & Triage Assistant',
    slug: 'careflow-health-assistant',
    image: '',
    description:
      'Structured consultation and intake companion helping health teams organize patient priorities clearly and respond earlier.',
    domain: 'Health & Clinical',
    lifecycleStage: 'pilot',
    division: 'Health & Impact',
    partnerName: 'Health Partner Network',
    metrics: ['Streamlined intake', 'Clear priority signals'],
    techStack: ['Guided Intake', 'Decision Support', 'Privacy-First'],
    liveLink: null,
    githubLink: null,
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
