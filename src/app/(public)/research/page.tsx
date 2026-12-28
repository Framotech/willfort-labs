import type { Metadata } from 'next';
import ResearchHubClient, {
  type ResearchPublication,
} from '@/components/research/ResearchHubClient';
import { STUDIO_RESEARCH_NOTES } from '@/data/landing';
import connectDB from '@/lib/db';
import { RESEARCH_TYPES, type ResearchType } from '@/lib/domain-constants';
import Post from '@/models/Post';

export const metadata: Metadata = {
  title: 'Research',
  description:
    'DeepMinds research papers, clinical briefs, systems architecture notes, and field studies from Willfort Labs.',
};

interface RawPostRecord {
  _id: unknown;
  title?: string;
  slug?: string;
  body?: string;
  coverImage?: string;
  category?: string;
  researchType?: string;
  domain?: string;
  abstract?: string;
  tags?: string[];
  readTime?: number;
  createdAt?: Date | string;
}

function stripMarkdown(input: string) {
  return input
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveResearchType(value?: string): ResearchType {
  return (RESEARCH_TYPES as readonly string[]).includes(value ?? '')
    ? (value as ResearchType)
    : 'Technical Report';
}

const FALLBACK_PUBLICATIONS: readonly ResearchPublication[] = STUDIO_RESEARCH_NOTES.map((note) => ({
  id: note.id,
  title: note.title,
  slug: note.id,
  researchType:
    note.category === 'Clinical Care' || note.category === 'Clinical Design'
      ? 'Clinical Brief'
      : note.category === 'Research' || note.category === 'Methodology'
        ? 'Research Paper'
        : 'Architecture Note',
  domain: note.category,
  abstract: note.excerpt,
  coverImage: note.image || '',
  readTime: note.readMinutes,
  tags: [note.category, 'DeepMinds'],
  publishedDate: 'Willfort DeepMinds',
  hasSlugPage: false,
}));

async function getPublishedResearch(): Promise<readonly ResearchPublication[]> {
  if (!process.env.MONGODB_URI) return FALLBACK_PUBLICATIONS;

  try {
    await connectDB();
    const rows = await Post.find({ published: true })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean<RawPostRecord[]>();

    if (!rows.length) return FALLBACK_PUBLICATIONS;

    return rows.map((row) => {
      const bodyText = stripMarkdown(row.body || '');
      const readTime =
        row.readTime && row.readTime > 0
          ? Math.round(row.readTime)
          : Math.max(3, Math.ceil(bodyText.split(/\s+/).filter(Boolean).length / 220));
      const dateStr = row.createdAt
        ? new Date(row.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : '';

      return {
        id: String(row._id),
        title: row.title || 'Untitled Research Note',
        slug: row.slug || String(row._id),
        researchType: resolveResearchType(row.researchType),
        domain: row.domain || row.category || 'Applied Systems',
        abstract: row.abstract?.trim() || bodyText.slice(0, 260) || 'Published research brief.',
        coverImage: row.coverImage || '',
        readTime,
        tags: Array.isArray(row.tags) ? row.tags : [],
        publishedDate: dateStr,
        hasSlugPage: true,
      };
    });
  } catch {
    return FALLBACK_PUBLICATIONS;
  }
}

export default async function ResearchPage() {
  const publications = await getPublishedResearch();
  return <ResearchHubClient publications={publications} />;
}
