import { Suspense } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs';
import SearchClient from './SearchClient';

export default function SearchPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Search' }]} />
      <h1 className="text-2xl font-bold">Search radio, stories and podcasts</h1>
      {/* The results read the query string with useSearchParams, so only they
          need a Suspense boundary for the static prerender. */}
      <Suspense fallback={null}>
        <SearchClient />
      </Suspense>
    </div>
  );
}
