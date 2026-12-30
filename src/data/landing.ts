/**
 * Centralized, strongly typed landing page data, navigation structure,
 * social defaults, and brand showcase chapter media mappings for Willfort.
 *
 * Media mapping (`public/media/`):
 * - `/media/hero-showcase.mp4`: Hero centerpiece visual intro.
 * - `/media/lab-expo.mp4`: Showcase reel Chapter 1 (`Willfort Showcase`, 0%–100%).
 * - `/media/about-lab.mp4`: Showcase reel Chapter 2 (`Product Craft`, 0%–50%)
 *   and Chapter 3 (`Built for People`, 50%–100%).
 */

export type PaletteKey = 'cobalt' | 'indigo' | 'teal';

export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export interface StudioBrand {
  readonly name: string;
  readonly logoSrc: string;
  readonly tagline: string;
  readonly defaultEmail: string;
  readonly defaultGithubUrl: string;
  readonly defaultLinkedinUrl: string;
}

export interface StudioChapter {
  readonly id: 'expo' | 'clinical' | 'bedside';
  readonly label: string;
  readonly src: '/media/lab-expo.mp4' | '/media/about-lab.mp4';
  readonly startFraction: number;
  readonly endFraction: number;
}

export interface FocusPortalItem {
  readonly id: 'clinical' | 'research' | 'academy';
  readonly title: string;
  readonly description: string;
  readonly kicker: string;
  readonly href: string;
  readonly stageClassName: string;
}

export interface SpotlightSlide {
  readonly id: string;
  readonly badge: string;
  readonly title: string;
  readonly description: string;
  readonly ctaLabel: string;
  readonly href: string;
  readonly palette: PaletteKey;
  readonly image?: string;
}

export interface ResearchArticle {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly readMinutes: number;
  readonly excerpt: string;
  readonly href: string;
  readonly image?: string;
  readonly palette: PaletteKey;
}

export interface EcosystemPartner {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly logoSrc?: string;
  readonly icon: 'clinical' | 'publicHealth' | 'enterprise' | 'research';
}

export const STUDIO_BRAND: StudioBrand = {
  name: 'Willfort',
  logoSrc: '/icon.png',
  tagline: 'Helpful Technology, AI & Open Learning',
  defaultEmail: 'hello@willfortlabs.com',
  defaultGithubUrl: 'https://github.com/Framotech',
  defaultLinkedinUrl: 'https://www.linkedin.com/in/francisamoako',
};

export const NAV_LINKS: readonly NavItem[] = [
  { label: 'Products', href: '/solutions' },
  { label: 'Insights', href: '/research' },
  { label: 'Academy', href: '/academy' },
  { label: 'Partnerships', href: '/partnerships' },
  { label: 'Company', href: '/about' },
];

export const FOOTER_NAVIGATION = {
  explore: [
    { label: 'Products & Solutions', href: '/solutions' },
    { label: 'Willfort Academy', href: '/academy' },
    { label: 'Partnerships', href: '/partnerships' },
  ] satisfies readonly NavItem[],
  research: [
    { label: 'Stories & Insights', href: '/research' },
    { label: 'About Willfort', href: '/about' },
    { label: 'Inside Willfort', href: '/#studio' },
  ] satisfies readonly NavItem[],
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Use', href: '/terms' },
  ] satisfies readonly NavItem[],
} as const;

export const HERO_CONTENT = {
  headlineLead: 'Technology that makes',
  headlineAccent: 'everyday life, work, and learning better.',
  subtitle:
    'Willfort builds helpful digital products, practical artificial intelligence, and accessible learning programs for people, teams, and organizations everywhere.',
  primaryCta: { label: 'Explore Products', href: '/solutions' } satisfies NavItem,
  secondaryCta: { label: 'Partner With Us', href: '/partnerships' } satisfies NavItem,
  videoSrc: '/media/hero-showcase.mp4',
} as const;

export const FOCUS_SECTION_META = {
  eyebrow: 'What We Do',
  headline: 'Helpful products, bold ideas, and open learning for everyone.',
  subheadline:
    'From everyday software and intelligent tools to modern organizations and student classrooms, we build technology designed around real people.',
} as const;

export const FOCUS_PORTALS: readonly FocusPortalItem[] = [
  {
    id: 'clinical',
    title: 'Helpful by design',
    description:
      'Simple, dependable products built to help individuals, businesses, and care teams accomplish more every day.',
    kicker: 'Products & Platforms',
    href: '/solutions',
    stageClassName: 'bg-gradient-to-br from-blue-100 via-sky-50 to-white',
  },
  {
    id: 'research',
    title: 'Shaping what comes next',
    description:
      'Fresh perspectives and practical breakthroughs in artificial intelligence, digital craft, and modern work.',
    kicker: 'Insights & Innovation',
    href: '/research',
    stageClassName: 'bg-gradient-to-br from-indigo-100 via-violet-50 to-white',
  },
  {
    id: 'academy',
    title: 'Grow with Willfort',
    description:
      'Free courses, structured programs, and a personal student canvas built to unlock skills and opportunity.',
    kicker: 'Willfort Academy',
    href: '/academy',
    stageClassName: 'bg-gradient-to-br from-teal-100 via-cyan-50 to-white',
  },
];

export const PALETTE_ORDER: readonly PaletteKey[] = ['cobalt', 'indigo', 'teal'];

export const PALETTE_STYLES: Record<
  PaletteKey,
  {
    readonly stageGradient: string;
    readonly badgeClass: string;
    readonly ctaClass: string;
  }
> = {
  cobalt: {
    stageGradient: 'bg-gradient-to-br from-blue-100/90 via-sky-50 to-indigo-50/70',
    badgeClass: 'bg-blue-50 text-[var(--accent)] ring-1 ring-blue-200/70',
    ctaClass:
      'bg-[var(--accent)] text-white hover:bg-[#1D4ED8] shadow-[0_10px_24px_-10px_rgba(37,99,235,0.55)]',
  },
  indigo: {
    stageGradient: 'bg-gradient-to-br from-indigo-100/90 via-violet-50 to-purple-50/60',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70',
    ctaClass:
      'bg-indigo-600 text-white hover:bg-indigo-700 shadow-[0_10px_24px_-10px_rgba(79,70,229,0.5)]',
  },
  teal: {
    stageGradient: 'bg-gradient-to-br from-teal-100/85 via-cyan-50 to-sky-50/70',
    badgeClass: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200/70',
    ctaClass:
      'bg-teal-600 text-white hover:bg-teal-700 shadow-[0_10px_24px_-10px_rgba(13,148,136,0.5)]',
  },
};

export const EXPLORE_SECTION_META = {
  eyebrow: 'FEATURED PRODUCTS',
  action: { label: 'View all products', href: '/solutions' } satisfies NavItem,
} as const;

export const STUDIO_SPOTLIGHT_SLIDES: readonly SpotlightSlide[] = [
  {
    id: 'willfort-ai-assist',
    badge: 'Artificial Intelligence',
    title: 'Intelligent Decision & Workflow Tools',
    description:
      'Thoughtful AI assistants that organize complex information and surface clear next steps so teams move with confidence.',
    ctaLabel: 'Explore products',
    href: '/solutions',
    palette: 'cobalt',
  },
  {
    id: 'willfort-business-suite',
    badge: 'For Organizations',
    title: 'Modern Business & Operations Platforms',
    description:
      'Calm, dependable workspaces crafted with growing teams to simplify daily operations, logistics, and collaboration.',
    ctaLabel: 'Partner with us',
    href: '/partnerships',
    palette: 'indigo',
  },
  {
    id: 'willfort-academy-canvas',
    badge: 'Education',
    title: 'Willfort Academy & Student Canvas',
    description:
      'An all-in-one institutional learning experience combining free courses, recorded lectures, assignments, and verified certificates.',
    ctaLabel: 'Explore Academy',
    href: '/academy',
    palette: 'teal',
  },
];

export const DEEPMINDS_SECTION_META = {
  heading: 'Stories & Insights',
  action: { label: 'Read all stories', href: '/research' } satisfies NavItem,
} as const;

export const STUDIO_RESEARCH_NOTES: readonly ResearchArticle[] = [
  {
    id: 'note-helpful-ai-teams',
    title: 'How Practical AI Helps Everyday Teams Focus',
    category: 'Artificial Intelligence',
    readMinutes: 4,
    excerpt:
      'Why the best intelligent tools stay quiet in the background — organizing information and surfacing timely context without adding noise.',
    href: '/research',
    palette: 'cobalt',
  },
  {
    id: 'note-calm-product-design',
    title: 'Designing Calm Digital Experiences',
    category: 'Product Design',
    readMinutes: 5,
    excerpt:
      'How clarity, thoughtful hierarchy, and human-centered simplicity turn complex work into effortless daily momentum.',
    href: '/research',
    palette: 'indigo',
  },
  {
    id: 'note-connected-operations',
    title: 'Building Reliable Tools for Growing Organizations',
    category: 'Business & Operations',
    readMinutes: 5,
    excerpt:
      'Turning scattered data and disconnected workflows into unified, dependable visibility for modern companies.',
    href: '/research',
    palette: 'teal',
  },
  {
    id: 'note-health-everyday-care',
    title: 'Bringing Clarity to Modern Healthcare Teams',
    category: 'Health & Impact',
    readMinutes: 4,
    excerpt:
      'Lessons from designing supportive tools that help busy care professionals spend more time with the people who matter most.',
    href: '/research',
    palette: 'cobalt',
  },
  {
    id: 'note-open-learning-builders',
    title: 'Making Quality Learning Accessible to Everyone',
    category: 'Education',
    readMinutes: 5,
    excerpt:
      'How free open courses and structured institutional learning paths open doors for students and professionals worldwide.',
    href: '/research',
    palette: 'indigo',
  },
  {
    id: 'note-trust-and-privacy',
    title: 'Privacy and Trust as Everyday Product Defaults',
    category: 'Company',
    readMinutes: 4,
    excerpt:
      'Why respecting people’s data, clarity, and control is the foundation of every product we build at Willfort.',
    href: '/research',
    palette: 'teal',
  },
];

export const STUDIO_CHAPTERS: readonly StudioChapter[] = [
  {
    id: 'expo',
    label: 'Willfort Showcase',
    src: '/media/lab-expo.mp4',
    startFraction: 0,
    endFraction: 1,
  },
  {
    id: 'clinical',
    label: 'Product Craft',
    src: '/media/about-lab.mp4',
    startFraction: 0,
    endFraction: 0.5,
  },
  {
    id: 'bedside',
    label: 'Built for People',
    src: '/media/about-lab.mp4',
    startFraction: 0.5,
    endFraction: 1,
  },
];

export const ECOSYSTEM_META = {
  heading: 'Built For Everyone',
} as const;

export const ECOSYSTEM_PARTNERS: readonly EcosystemPartner[] = [
  {
    id: 'people-and-creators',
    label: 'People & Creators',
    detail: 'Everyday helpful tools',
    icon: 'clinical',
  },
  {
    id: 'growing-businesses',
    label: 'Growing Businesses',
    detail: 'Smart daily operations',
    icon: 'enterprise',
  },
  {
    id: 'health-and-communities',
    label: 'Health & Public Impact',
    detail: 'Trusted care & community tools',
    icon: 'publicHealth',
  },
  {
    id: 'universities-and-learners',
    label: 'Schools & Learners',
    detail: 'Open courses & Canvas LMS',
    icon: 'research',
  },
];

export const COLLABORATE_CTA = {
  eyebrow: 'WORK WITH WILLFORT',
  headline: 'Ready to build something helpful, ambitious, and built to last?',
  primaryAction: { label: 'Partner With Us', href: '/partnerships' } satisfies NavItem,
  secondaryAction: { label: 'Explore Products', href: '/solutions' } satisfies NavItem,
} as const;
