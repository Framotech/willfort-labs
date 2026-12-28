import type { Metadata } from 'next';
import ProjectsSection from '@/components/sections/ProjectsSection';

export const metadata: Metadata = {
  title: 'Solutions',
  description:
    'Applied software systems, clinical intelligence tools, and production engineering case studies built by Willfort Labs.',
};

export default function SolutionsPage() {
  return <ProjectsSection />;
}
