'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Mic } from 'lucide-react';
import type { PodcastListResult } from '@/lib/content';

type Props = {
  initialData: PodcastListResult;
  q: string;
  category: string;
  page: number;
};

function excerpt(text: string | null, max = 140) {
  if (!text) return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean;
}

export default function PodcastsClient({ initialData, q, category, page }: Props) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['podcasts', q, category, page],
    initialData,
    queryFn: async () => {
      const params = new URLSearchParams({ q, category, page: String(page) });
      const res = await fetch(`/api/podcasts?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const buildHref = (over: Record<string, string>) => {
    const params = new URLSearchParams({ q, category, ...over });
    if (!over.page) params.delete('page');
    return `/podcasts?${params}`;
  };

  const total = data?.total || 0;
  const pages = data?.pages || 1;

  return (
    <>
      <form action="/podcasts" className="flex flex-wrap gap-2 items-center">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search podcasts"
          aria-label="Search podcasts"
          className="flex-1 min-w-[200px] border border-gray-300 dark:border-gray-700 rounded-full px-4 py-2.5 bg-transparent"
        />
        <select
          name="category"
          defaultValue={category}
          aria-label="Filter by category"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 bg-transparent text-sm"
        >
          <option value="">All categories</option>
          {data?.categories?.map((c: any) => (
            <option key={c.category} value={c.category}>
              {c.category} ({c.count})
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-indigo-600 text-white rounded-full px-6 py-2.5 font-medium hover:bg-indigo-700"
        >
          Search
        </button>
      </form>

      <p className="text-sm text-gray-500" role="status">
        {isLoading ? 'Loading…' : `${total.toLocaleString()} shows found`}
      </p>

      {error && (
        <p className="text-red-600 dark:text-red-400" role="alert">
          Could not load podcasts. Please try again.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {data?.podcasts?.map((p: any) => {
          const description = excerpt(p.description);
          return (
            <Link
              key={p.id}
              href={`/podcasts/${p.slug}`}
              className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex gap-3 hover:bg-gray-50 dark:hover:bg-gray-900"
            >
              {p.artwork_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.artwork_url}
                  alt={`${p.title} - podcast cover`}
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0">
                  <Mic size={20} className="text-indigo-600 dark:text-indigo-300" aria-hidden />
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-medium truncate">{p.title}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{p.publisher}</p>
                {p.category && <p className="text-xs text-gray-400 mt-1">{p.category}</p>}
                {description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{description}</p>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {!isLoading && total === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="font-medium">No podcasts match your search.</p>
          <p className="text-sm mt-1">Try a different word or category.</p>
        </div>
      )}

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

      <p className="text-xs text-gray-500">
        Source:{' '}
        <a
          href="https://itunes.apple.com"
          className="underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Apple iTunes Search API
        </a>{' '}
        and each show's public RSS feed. Shows stay in the language their publishers use.
      </p>
    </>
  );
}
