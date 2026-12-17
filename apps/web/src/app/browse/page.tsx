import { Suspense } from 'react';
import type { Metadata } from 'next';
import BrowseClient from './BrowseClient';
import { urlFor, alternatesFor } from '@/lib/site';

const FILTER_PARAMS = ['q', 'country', 'genre', 'language', 'sort', 'page'];

/**
 * Filtered or paginated browse results are noindex — those URLs are near-infinite
 * and have no fixed content. The unfiltered /browse page stays indexable.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = FILTER_PARAMS.some((key) => {
    const value = sp[key];
    return Array.isArray(value) ? value.length > 0 : Boolean(value);
  });
  return {
    alternates: { canonical: urlFor('/browse'), languages: alternatesFor('/browse') },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function BrowsePage() {
  // BrowseClient reads the query string with useSearchParams, so it needs a
  // Suspense boundary for the static prerender (Next.js CSR bailout).
  return (
    <Suspense fallback={null}>
      <BrowseClient />
    </Suspense>
  );
}
