'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { StationCardView, SearchBox, chipColor } from '@/components/StationCard';
import Breadcrumbs from '@/components/Breadcrumbs';

type Tab = 'stations' | 'stories' | 'podcasts';

const TABS: { key: Tab; label: string }[] = [
  { key: 'stations', label: 'Stations' },
  { key: 'stories', label: 'Stories' },
  { key: 'podcasts', label: 'Podcasts' },
];

type Taxon = { code?: string; name: string; tag?: string; station_count: number };

export default function SearchPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const q = sp.get('q') || '';
  const sort = sp.get('sort') || 'popular';
  const page = Number(sp.get('page')) || 1;
  const [activeTab, setActiveTab] = useState<Tab>('stations');

  // Counts for all three tabs (cheap countOnly queries)
  const counts = useQuery({
    queryKey: ['search-counts', q],
    queryFn: async () => {
      const kinds: Tab[] = ['stations', 'stories', 'podcasts'];
      const res = await Promise.all(
        kinds.map((k) =>
          fetch(`/api/search?type=${k}&q=${encodeURIComponent(q)}&countOnly=1`).then((r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
          })
        )
      );
      return {
        stations: res[0].total,
        stories: res[1].total,
        podcasts: res[2].total,
        blocked: res[0].blocked,
      };
    },
    enabled: q.length > 0,
  });

  // Results for the active tab
  const results = useQuery({
    queryKey: ['search', q, activeTab, sort, page],
    queryFn: async () => {
      const params = new URLSearchParams({ type: activeTab, q, sort, page: String(page) });
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    enabled: q.length > 0,
  });

  const suggestions = useQuery({
    queryKey: ['search-suggestions'],
    queryFn: async () => {
      const [g, c] = await Promise.all([
        fetch('/api/taxonomy?type=genres').then((r) => (r.ok ? r.json() : { items: [] })),
        fetch('/api/taxonomy?type=countries').then((r) => (r.ok ? r.json() : { items: [] })),
      ]);
      return { genres: g.items.slice(0, 8), countries: c.items.slice(0, 8) };
    },
  });

  const buildHref = (over: Record<string, string>) => {
    const params = new URLSearchParams({ q, sort, ...over });
    if (!over.page) params.delete('page');
    return `/search?${params}`;
  };

  const total = results.data?.total || 0;
  const pages = results.data?.pages || 1;
  const blocked = counts.data?.blocked || false;
  const noMatches = q.length > 0 && !blocked && !results.isLoading && total === 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Search' }]} />
      <h1 className="text-2xl font-bold">Search</h1>

      <SearchBox />

      {q.length === 0 && (
        <p className="text-gray-500 dark:text-gray-400">
          Type something above and press Search to look across stations, stories and podcasts.
        </p>
      )}

      {blocked && (
        <div className="border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950 rounded-xl p-4 text-amber-900 dark:text-amber-200">
          <p className="font-medium">That search isn't something we can help with.</p>
          <p className="text-sm mt-1">
            Try a genre like jazz or news, or a country — there's a world of radio out there.
          </p>
        </div>
      )}

      {q.length > 0 && !blocked && (
        <>
          {/* Tabs with counts */}
          <div
            role="tablist"
            aria-label="Result types"
            className="flex gap-1 border-b border-gray-200 dark:border-gray-800"
          >
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={activeTab === t.key}
                onClick={() => {
                  setActiveTab(t.key);
                  if (activeTab !== t.key) {
                    router.push(`/search?q=${encodeURIComponent(q)}&sort=${sort}`);
                  }
                }}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
                  activeTab === t.key
                    ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {t.label}
                {counts.data && (
                  <span className="ml-1.5 text-xs text-gray-400">
                    {counts.data[t.key].toLocaleString()}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Sort */}
          <form action="/search" className="flex items-center gap-2">
            <input type="hidden" name="q" value={q} />
            <label htmlFor="search-sort" className="text-sm text-gray-500">
              Sort
            </label>
            <select
              id="search-sort"
              name="sort"
              defaultValue={sort}
              onChange={(e) => e.currentTarget.form?.requestSubmit()}
              className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-2 bg-transparent text-sm"
            >
              <option value="popular">Most popular</option>
              <option value="az">A to Z</option>
              <option value="newest">Newest</option>
            </select>
          </form>

          <p className="text-sm text-gray-500 dark:text-gray-400" role="status">
            {results.isLoading
              ? 'Searching…'
              : `${total.toLocaleString()} ${activeTab === 'stations' ? 'stations' : activeTab === 'stories' ? 'stories' : 'podcasts'} found`}
          </p>

          {results.error && (
            <p className="text-red-600 dark:text-red-400" role="alert">
              Could not load results. Please try again.
            </p>
          )}

          {/* Results per tab */}
          {activeTab === 'stations' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {results.data?.results?.map((s: any) => (
                <StationCardView key={s.id} station={s} />
              ))}
            </div>
          )}
          {activeTab === 'stories' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {results.data?.results?.map((s: any) => (
                <Link
                  key={s.id}
                  href={`/stories/${s.slug}`}
                  className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 hover:bg-gray-50 dark:hover:bg-gray-900"
                >
                  <p className="font-medium">{s.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {s.author || 'Unknown'} · {s.chapter_count} chapters
                  </p>
                </Link>
              ))}
            </div>
          )}
          {activeTab === 'podcasts' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {results.data?.results?.map((p: any) => (
                <Link
                  key={p.id}
                  href={`/podcasts/${p.slug}`}
                  className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 hover:bg-gray-50 dark:hover:bg-gray-900"
                >
                  <p className="font-medium">{p.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{p.publisher}</p>
                </Link>
              ))}
            </div>
          )}

          {/* Friendly no-matches panel with suggestions */}
          {noMatches && (
            <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-6 text-center space-y-4">
              <p className="font-medium">No matches for that search.</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Check the spelling, or try one of these popular picks:
              </p>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2 justify-center">
                  {suggestions.data?.genres?.map((g: Taxon) => (
                    <Link
                      key={g.tag}
                      href={`/genre/${encodeURIComponent(g.tag || g.name)}`}
                      className={`px-3 py-1.5 rounded-full text-sm ${chipColor(g.tag || g.name)}`}
                    >
                      {g.tag || g.name}
                    </Link>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 justify-center">
                  {suggestions.data?.countries?.map((c: Taxon) => (
                    <Link
                      key={c.code}
                      href={`/radio/${c.code?.toLowerCase()}`}
                      className={`px-3 py-1.5 rounded-full text-sm ${chipColor(c.name)}`}
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Page numbers */}
          {pages > 1 && (
            <nav aria-label="Pages" className="flex flex-wrap gap-1 justify-center pt-2">
              {Array.from({ length: Math.min(pages, 15) }, (_, i) => i + 1).map((n) => (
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
        </>
      )}
    </div>
  );
}
