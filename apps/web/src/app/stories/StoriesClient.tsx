'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import type { StoryListResult } from '@/lib/content';

type Props = {
  initialData: StoryListResult;
  q: string;
  language: string;
  sort: string;
  page: number;
};

function excerpt(text: string | null, max = 140) {
  if (!text) return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean;
}

export default function StoriesClient({ initialData, q, language, sort, page }: Props) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['stories', q, language, sort, page],
    initialData,
    queryFn: async () => {
      const params = new URLSearchParams({ q, language, sort, page: String(page) });
      const res = await fetch(`/api/stories?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const languages = useQuery({
    queryKey: ['story-languages'],
    queryFn: async () => {
      const res = await fetch('/api/taxonomy?type=languages');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const buildHref = (over: Record<string, string>) => {
    const params = new URLSearchParams({ q, language, sort, ...over });
    if (!over.page) params.delete('page');
    return `/stories?${params}`;
  };

  const total = data?.total || 0;
  const pages = data?.pages || 1;

  return (
    <>
      <form action="/stories" className="flex flex-wrap gap-2 items-center">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search stories"
          aria-label="Search stories"
          className="flex-1 min-w-[200px] border border-gray-300 dark:border-gray-700 rounded-full px-4 py-2.5 bg-transparent"
        />
        <select
          name="language"
          defaultValue={language}
          aria-label="Filter by language"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 bg-transparent text-sm"
        >
          <option value="">All languages</option>
          {languages.data?.items?.map((l: any) => (
            <option key={l.name} value={l.name}>
              {l.name}
            </option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={sort}
          aria-label="Sort stories"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 bg-transparent text-sm"
        >
          <option value="az">A to Z</option>
          <option value="newest">Newest</option>
        </select>
        <button
          type="submit"
          className="bg-indigo-600 text-white rounded-full px-6 py-2.5 font-medium hover:bg-indigo-700"
        >
          Search
        </button>
      </form>

      <p className="text-sm text-gray-500" role="status">
        {isLoading ? 'Loading…' : `${total.toLocaleString()} stories found`}
      </p>

      {error && (
        <p className="text-red-600 dark:text-red-400" role="alert">
          Could not load stories. Please try again.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {data?.stories?.map((s: any) => {
          const description = excerpt(s.description);
          return (
            <Link
              key={s.id}
              href={`/stories/${s.slug}`}
              className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 hover:bg-gray-50 dark:hover:bg-gray-900"
            >
              {s.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.image_url}
                  alt={`${s.title} - audiobook cover`}
                  className="w-full h-32 object-cover rounded-lg mb-2"
                  onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
                />
              )}
              {!s.image_url && (
                <BookOpen className="text-indigo-600 dark:text-indigo-400 mb-2" aria-hidden />
              )}
              <h2 className="font-medium">{s.title}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {s.author} · {s.language}
              </p>
              {description && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{description}</p>
              )}
              {s.chapter_count > 0 && (
                <p className="text-xs text-gray-400 mt-1">{s.chapter_count} chapters</p>
              )}
            </Link>
          );
        })}
      </div>

      {!isLoading && total === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="font-medium">No stories match your search.</p>
          <p className="text-sm mt-1">Try a different word or language.</p>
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
          href="https://librivox.org"
          className="underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          LibriVox
        </a>{' '}
        — public-domain audiobooks. Stories and their titles stay in the language they were
        published in.
      </p>
    </>
  );
}
