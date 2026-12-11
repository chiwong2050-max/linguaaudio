import type { Metadata } from 'next';

/** Search result pages are noindex — they are infinite URL space with no fixed content. */
export const metadata: Metadata = {
  title: 'Search',
  robots: { index: false, follow: true },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
