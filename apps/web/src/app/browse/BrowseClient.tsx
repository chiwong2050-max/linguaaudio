'use client';

import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { StationCardView } from '@/components/StationCard';
import type { StationListResult } from '@/lib/catalog';

export default function BrowseClient({ initial }: { initial?: StationListResult }) {
  const sp = useSearchParams();
  const q = sp.get('q') || '';
  const country = sp.get('country') || '';
  const genre = sp.get('genre') || '';
  const language = sp.get('language') || '';
  const sort = sp.get('sort') || 'popular';
  const page = Number(sp.get('page')) || 1;

  const { data, isLoading, error } = useQuery({
    queryKey: ['stations', q, country, genre, language, sort, page],
    initialData: initial,
    queryFn: async () => {
      const params = new URLSearchParams({ q, country, genre, language, sort, page: String(page) });
      const res = await fetch(`/api/stations?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const countries = useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const res = await fetch('/api/taxonomy?type=countries');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const buildHref = (over: Record<string, string>) => {
    const params = new URLSearchParams({
      q,
      country,
      genre,
      language,
      sort,
      page: String(page),
      ...over,
    });
    if (!over.page) params.delete('page');
    return `/browse?${params}`;
  };

  const total = data?.total || 0;
  const pages = data?.pages || 1;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <h1 className="text-2xl font-bold">Browse stations</h1>

      <form action="/browse" className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search name"
          aria-label="Search stations by name"
          className="col-span-2 sm:col-span-1 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm"
        />
        <select
          name="country"
          defaultValue={country}
          aria-label="Country"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-2 bg-transparent text-sm"
        >
          <option value="">All countries</option>
          {countries.data?.items?.map((c: any) => (
            <option key={c.code} value={c.code}>
              {c.name} ({c.station_count})
            </option>
          ))}
        </select>
        <input type="hidden" name="genre" value={genre} />
        <input type="hidden" name="language" value={language} />
        <select
          name="sort"
          defaultValue={sort}
          aria-label="Sort"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-2 bg-transparent text-sm"
        >
          <option value="popular">Most popular</option>
          <option value="az">A to Z</option>
          <option value="newest">Newest</option>
        </select>
        <button
          type="submit"
          className="bg-indigo-600 text-white rounded-full px-4 py-2 text-sm font-medium hover:bg-indigo-700"
        >
          Search
        </button>
      </form>

      {genre && (
        <p className="text-sm">
          Genre: <span className="font-medium">{genre}</span> ·{' '}
          <a href={buildHref({ genre: '' })} className="underline">
            clear
          </a>
        </p>
      )}
      {language && (
        <p className="text-sm">
          Language: <span className="font-medium">{language}</span> ·{' '}
          <a href={buildHref({ language: '' })} className="underline">
            clear
          </a>
        </p>
      )}

      <p className="text-sm text-gray-500 dark:text-gray-400" role="status">
        {isLoading ? 'Loading…' : `${total.toLocaleString()} stations found`}
      </p>

      {error && (
        <p className="text-red-600 dark:text-red-400" role="alert">
          Could not load stations. Please try again.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {data?.stations?.map((s: any) => (
          <StationCardView key={s.id} station={s} />
        ))}
      </div>

      {!isLoading && total === 0 && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="font-medium">No stations match your search.</p>
          <p className="text-sm mt-1">Try a different word, country or genre.</p>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex flex-wrap gap-1 justify-center pt-2">
          {Array.from({ length: Math.min(pages, 20) }, (_, i) => i + 1).map((n) => (
            <a
              key={n}
              href={buildHref({ page: String(n) })}
              aria-current={n === page ? 'page' : undefined}
              className={`px-3 py-2 rounded text-sm ${
                n === page
                  ? 'bg-indigo-600 text-white'
                  : 'border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {n}
            </a>
          ))}
        </nav>
      )}
    </div>
  );
}
