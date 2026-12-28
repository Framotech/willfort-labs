import type { Metadata } from 'next';
import BlogSection from '@/components/sections/BlogSection';

export const metadata: Metadata = {
  title: 'Research',
  description:
    'DeepMinds research papers, clinical briefs, systems architecture notes, and field studies from Willfort Labs.',
};

export default function ResearchPage() {
  return <BlogSection />;
}
