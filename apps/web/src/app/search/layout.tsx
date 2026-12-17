import { Suspense } from 'react';
import type { Metadata } from 'next';
import { urlFor } from '@/lib/site';

/** Search result pages are noindex — they are infinite URL space with no fixed content. */
export const metadata: Metadata = {
  title: 'Search',
  alternates: { canonical: urlFor('/search') },
  robots: { index: false, follow: true },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  // The search page reads the query string with useSearchParams, so it needs a
  // Suspense boundary for the static prerender (Next.js CSR bailout).
  return <Suspense fallback={null}>{children}</Suspense>;
}
