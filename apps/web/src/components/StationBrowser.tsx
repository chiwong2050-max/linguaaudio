'use client';

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { StationCardView, SearchBox } from './StationCard';
import Breadcrumbs, { Crumb } from './Breadcrumbs';
import type { StationListResult } from '@/lib/catalog';

export type FilterOption = { value: string; label: string; count: number };

export type StationBrowserProps = {
  title: string;
  crumbs: Crumb[];
  /** Fixed filter values passed from the URL path (not user-editable). */
  fixed?: { country?: string; genre?: string; language?: string };
  /** Optional filter dropdowns to show. */
  filters?: ('genre' | 'language')[];
  /** Options for the filter dropdowns. */
  filterOptions?: { genres?: FilterOption[]; languages?: FilterOption[] };
  /** Server-fetched first page of stations, used to render the initial HTML. */
  initialData?: StationListResult;
  intro?: string;
};

export default function StationBrowser({
  title,
  crumbs,
  fixed = {},
  filters = [],
  filterOptions = {},
  initialData,
  intro,
}: StationBrowserProps) {
  const sp = useSearchParams();
  const q = sp.get('q') || '';
  const genre = fixed.genre || sp.get('genre') || '';
  const language = fixed.language || sp.get('language') || '';
  const country = fixed.country || sp.get('country') || '';
  const sort = sp.get('sort') || 'popular';
  const page = Number(sp.get('page')) || 1;

  const { data, isLoading, error } = useQuery({
    queryKey: ['stations', q, country, genre, language, sort, page],
    initialData,
    queryFn: async () => {
      const params = new URLSearchParams({ q, country, genre, language, sort, page: String(page) });
      const res = await fetch(`/api/stations?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const buildHref = (over: Record<string, string>) => {
    const params = new URLSearchParams({ q, genre, language, sort, ...over });
    if (country) params.set('country', country);
    if (!over.page) params.delete('page');
    return `?${params}`;
  };

  const total = data?.total || 0;
  const pages = data?.pages || 1;
  const pageNumbers = Array.from({ length: Math.min(pages, 15) }, (_, i) => i + 1);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={crumbs} />
      <h2 className="text-2xl font-bold">{title}</h2>
      {intro && <p className="text-gray-600 dark:text-gray-400">{intro}</p>}

      <SearchBox />

      <form action="" method="get" className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
        {q && <input type="hidden" name="q" value={q} />}
        {country && <input type="hidden" name="country" value={country} />}
        {fixed.genre && <input type="hidden" name="genre" value={fixed.genre} />}
        {fixed.language && <input type="hidden" name="language" value={fixed.language} />}
        {filters.includes('genre') && (
          <select
            name="genre"
            defaultValue={genre}
            aria-label="Filter by genre"
            className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-2 bg-transparent text-sm"
          >
            <option value="">All genres</option>
            {filterOptions.genres?.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label} ({g.count})
              </option>
            ))}
          </select>
        )}
        {filters.includes('language') && (
          <select
            name="language"
            defaultValue={language}
            aria-label="Filter by language"
            className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-2 bg-transparent text-sm"
          >
            <option value="">All languages</option>
            {filterOptions.languages?.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label} ({l.count})
              </option>
            ))}
          </select>
        )}
        <select
          name="sort"
          defaultValue={sort}
          aria-label="Sort stations"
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
          Apply
        </button>
      </form>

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
          <p className="font-medium">No stations match your filters.</p>
          <p className="text-sm mt-1">Try a different genre, language or search word.</p>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex flex-wrap gap-1 justify-center pt-2">
          {pageNumbers.map((n) => (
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
