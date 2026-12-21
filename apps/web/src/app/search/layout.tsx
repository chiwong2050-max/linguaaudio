import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

/** Search result pages are noindex — they are infinite URL space with no fixed content. */
export const metadata: Metadata = pageMetadata({
  path: '/search',
  title: 'Search',
  description:
    'Search live radio stations, audiobook stories and podcasts by name, genre, country or language on Lingua Audio.',
  robots: { index: false, follow: true },
});

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
