'use client';

import { useId, useMemo, useState } from 'react';
import Link from 'next/link';

export type TopicItem = {
  slug: string;
  label: string;
  language: string;
  count: number;
};

/** Zero-cost client-side filter for the /videos hub index. */
export default function TopicFilter({ topics }: { topics: TopicItem[] }) {
  const [query, setQuery] = useState('');
  const inputId = useId();
  const needle = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      needle
        ? topics.filter(
            (t) =>
              t.label.toLowerCase().includes(needle) || t.language.toLowerCase().includes(needle)
          )
        : topics,
    [topics, needle]
  );

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={inputId} className="sr-only">
          Filter video topics
        </label>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter topics by language or title…"
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm sm:max-w-sm dark:border-gray-700 dark:bg-gray-900"
        />
      </div>

      {filtered.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {filtered.map((topic) => (
            <li key={topic.slug}>
              <Link
                href={`/videos/${topic.slug}`}
                className="block h-full rounded-lg border border-gray-200 p-4 hover:border-indigo-400 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
              >
                <span className="block font-medium">{topic.label}</span>
                <span className="mt-1 block text-sm text-gray-500 dark:text-gray-400">
                  {topic.language} · {topic.count} videos
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">No topics match “{query}”.</p>
      )}
    </div>
  );
}
