'use client';

import { useId, useMemo, useState } from 'react';
import Link from 'next/link';
import LiteYouTube from './LiteYouTube';
import type { CuratedVideo } from '@/lib/curatedVideos';

export type VideoGroup = {
  heading?: string;
  hubHref?: string;
  hubLabel?: string;
  videos: CuratedVideo[];
};

/**
 * Client-side title filter for a list of curated videos, plus the lite
 * click-to-play cards. No external libraries and no network requests.
 */
export default function VideoCollection({ groups }: { groups: VideoGroup[] }) {
  const [query, setQuery] = useState('');
  const inputId = useId();
  const total = groups.reduce((n, g) => n + g.videos.length, 0);
  const needle = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      groups
        .map((g) => ({
          ...g,
          videos: needle
            ? g.videos.filter((v) => v.title.toLowerCase().includes(needle))
            : g.videos,
        }))
        .filter((g) => g.videos.length > 0),
    [groups, needle]
  );

  return (
    <div className="space-y-6">
      {total >= 3 && (
        <div>
          <label htmlFor={inputId} className="sr-only">
            Filter videos by title
          </label>
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter videos by title…"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm sm:max-w-sm dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
      )}

      {filtered.map((group) => (
        <div key={group.heading || group.hubHref || group.videos[0]?.id} className="space-y-3">
          {(group.heading || group.hubHref) && (
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {group.heading && <h3 className="text-lg font-semibold">{group.heading}</h3>}
              {group.hubHref && group.hubLabel && (
                <Link
                  href={group.hubHref}
                  className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {group.hubLabel}
                </Link>
              )}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.videos.map((video) => (
              <LiteYouTube key={video.id} video={video} />
            ))}
          </div>
        </div>
      ))}

      {needle && filtered.length === 0 && (
        <p className="text-sm text-gray-500 dark:text-gray-400">No videos match “{query}”.</p>
      )}
    </div>
  );
}
