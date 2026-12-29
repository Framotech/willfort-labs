import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Student Sign In | Willfort Academy',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
