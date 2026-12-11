import { Suspense } from 'react';
import type { Metadata } from 'next';
import { urlFor, alternatesFor } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Podcasts',
  description:
    'Podcast shows from open public feeds, with full source credit. Audio streams from the original publisher.',
  alternates: { canonical: urlFor('/podcasts'), languages: alternatesFor('/podcasts') },
};

export default function PodcastsLayout({ children }: { children: React.ReactNode }) {
  // The podcasts page reads the query string with useSearchParams, so it needs a
  // Suspense boundary for the static prerender (Next.js CSR bailout).
  return <Suspense fallback={null}>{children}</Suspense>;
}
