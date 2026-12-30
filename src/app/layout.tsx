import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { DM_Sans, Inter, JetBrains_Mono } from 'next/font/google';
import { THEME_STORAGE_KEY, ThemeProvider } from '@/components/shared/ThemeProvider';
import { getPublicAppUrl } from '@/lib/env';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--sans',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--display',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--mono',
  display: 'swap',
});

const themeInitScript = `
(function() {
  try {
    var pref = localStorage.getItem('${THEME_STORAGE_KEY}');
    var resolved = 'light';
    if (pref === 'dark') {
      resolved = 'dark';
    } else if (pref === 'system') {
      resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
  }
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(getPublicAppUrl()),
  title: {
    default: 'Willfort | Products, AI & Academy',
    template: '%s | Willfort',
  },
  description:
    'Willfort builds helpful digital products, practical artificial intelligence, and accessible learning programs for people and organizations everywhere.',
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
  openGraph: {
    title: 'Willfort | Products, AI & Academy',
    description:
      'Willfort builds helpful digital products, practical artificial intelligence, and accessible learning programs for people and organizations everywhere.',
    images: [
      {
        url: '/icon.png',
        width: 512,
        height: 512,
        alt: 'Willfort',
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" afterSignOutUrl="/">
      <html
        lang="en"
        data-theme="light"
        className={`${inter.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
        suppressHydrationWarning
      >
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        </head>
        <body className="font-sans antialiased">
          <ThemeProvider>{children}</ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
