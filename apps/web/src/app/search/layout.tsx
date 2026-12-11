import { Suspense } from 'react';
import type { Metadata } from 'next';

/** Search result pages are noindex — they are infinite URL space with no fixed content. */
export const metadata: Metadata = {
  title: 'Search',
  robots: { index: false, follow: true },
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  // The search page reads the query string with useSearchParams, so it needs a
  // Suspense boundary for the static prerender (Next.js CSR bailout).
  return <Suspense fallback={null}>{children}</Suspense>;
}
