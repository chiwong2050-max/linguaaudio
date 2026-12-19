import { Suspense } from 'react';
import type { Metadata } from 'next';
import { pageMetadata, alternatesFor } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/stories',
  title: 'Stories to listen to',
  description:
    'Free public-domain audiobook stories from LibriVox, read by volunteers. Family-friendly.',
  languages: alternatesFor('/stories'),
});

export default function StoriesLayout({ children }: { children: React.ReactNode }) {
  // The stories page reads the query string with useSearchParams, so it needs a
  // Suspense boundary for the static prerender (Next.js CSR bailout).
  return <Suspense fallback={null}>{children}</Suspense>;
}
