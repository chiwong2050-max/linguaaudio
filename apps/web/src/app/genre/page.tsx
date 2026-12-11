'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import SearchBox from '@/components/StationCard';

export default function GenresIndexPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['genres-index'],
    queryFn: async () => {
      const res = await fetch('/api/taxonomy?type=genres');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Genres' }]} />
      <h1 className="text-2xl font-bold">Radio by genre</h1>
      <p className="text-gray-600 dark:text-gray-400">Pick a genre to see its stations.</p>

      <SearchBox />

      {isLoading && <p className="text-gray-500">Loading…</p>}
      {error && (
        <p className="text-red-600 dark:text-red-400" role="alert">
          Could not load genres. Please try again.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {data?.items?.map((g: any) => (
          <Link
            key={g.tag}
            href={`/genre/${encodeURIComponent(g.tag)}`}
            className="px-3 py-1.5 rounded-full text-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
          >
            {g.tag} <span className="text-gray-400">{g.station_count}</span>
          </Link>
        ))}
      </div>

      {!isLoading && data?.items?.length === 0 && (
        <p className="text-gray-500">No genres with working stations yet.</p>
      )}
    </div>
  );
}
