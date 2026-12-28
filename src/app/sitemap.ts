import type { MetadataRoute } from 'next';
import connectDB from '@/lib/db';
import { getPublicAppUrl } from '@/lib/env';
import { logger } from '@/lib/logger';
import Course from '@/models/Course';
import Post from '@/models/Post';
import Project from '@/models/Project';

interface SlugRecord {
  slug?: string;
  updatedAt?: Date;
}

const STATIC_PUBLIC_PATHS = [
  { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
  { path: '/solutions', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/research', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/academy', priority: 0.9, changeFrequency: 'weekly' as const },
  { path: '/partnerships', priority: 0.85, changeFrequency: 'monthly' as const },
  { path: '/about', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/studio', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/community', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/contact', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/resume', priority: 0.6, changeFrequency: 'monthly' as const },
  { path: '/privacy', priority: 0.4, changeFrequency: 'yearly' as const },
  { path: '/terms', priority: 0.4, changeFrequency: 'yearly' as const },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getPublicAppUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PUBLIC_PATHS.map((entry) => ({
    url: `${baseUrl}${entry.path}`,
    lastModified: now,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  if (!process.env.MONGODB_URI) {
    return staticEntries;
  }

  try {
    await connectDB();
    const [projects, posts, courses] = await Promise.all([
      Project.find({ published: true }).select('slug updatedAt').lean<SlugRecord[]>(),
      Post.find({ published: true }).select('slug updatedAt').lean<SlugRecord[]>(),
      Course.find({ published: true }).select('slug updatedAt').lean<SlugRecord[]>(),
    ]);

    const dynamicEntries: MetadataRoute.Sitemap = [
      ...projects
        .filter((item): item is { slug: string; updatedAt?: Date } => Boolean(item.slug))
        .map((item) => ({
          url: `${baseUrl}/solutions/${encodeURIComponent(item.slug)}`,
          lastModified: item.updatedAt ?? now,
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        })),
      ...posts
        .filter((item): item is { slug: string; updatedAt?: Date } => Boolean(item.slug))
        .map((item) => ({
          url: `${baseUrl}/research/${encodeURIComponent(item.slug)}`,
          lastModified: item.updatedAt ?? now,
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        })),
      ...courses
        .filter((item): item is { slug: string; updatedAt?: Date } => Boolean(item.slug))
        .map((item) => ({
          url: `${baseUrl}/academy/${encodeURIComponent(item.slug)}`,
          lastModified: item.updatedAt ?? now,
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        })),
    ];

    return [...staticEntries, ...dynamicEntries];
  } catch (error) {
    logger.warn(
      'Sitemap dynamic lookup skipped; falling back to static routes',
      {
        route: '/sitemap.xml',
      },
      error,
    );
    return staticEntries;
  }
}
