import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { THEME_STORAGE_KEY, ThemeProvider } from '@/components/shared/ThemeProvider';
import { getPublicAppUrl } from '@/lib/env';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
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
    default: 'Willfort Labs | Applied Research, Solutions & Academy',
    template: '%s | Willfort Labs',
  },
  description:
    'Multidisciplinary technology and applied research firm building production systems, scientific tools, and Willfort Academy engineering tracks.',
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
  openGraph: {
    title: 'Willfort Labs | Applied Research, Solutions & Academy',
    description:
      'Multidisciplinary technology and applied research firm building production systems, scientific tools, and Willfort Academy engineering tracks.',
    images: [
      {
        url: '/logo.png',
        width: 1608,
        height: 360,
        alt: 'Willfort Labs',
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider signInUrl="/admin/sign-in" afterSignOutUrl="/">
      <html
        lang="en"
        data-theme="light"
        className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
        suppressHydrationWarning
      >
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        </head>
        <body className="antialiased">
          <ThemeProvider>{children}</ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
