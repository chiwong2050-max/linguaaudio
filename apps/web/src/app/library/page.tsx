'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StationCardView } from '@/components/StationCard';
import { Heart, Clock, ListMusic, Trash2, Share2 } from 'lucide-react';
import { deviceFetch } from '@/utils/device';

type Tab = 'favourites' | 'recent' | 'playlists';
const TABS: { key: Tab; label: string; icon: any }[] = [
  { key: 'favourites', label: 'Favourites', icon: Heart },
  { key: 'recent', label: 'Recent', icon: Clock },
  { key: 'playlists', label: 'Playlists', icon: ListMusic },
];
const PER_PAGE = 24;

export default function LibraryPage() {
  const [tab, setTab] = useState<Tab>('favourites');
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const me = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await deviceFetch('/api/me');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const library = useQuery({
    queryKey: ['library', tab, page],
    queryFn: async () => {
      const res = await deviceFetch(`/api/library?tab=${tab}&page=${page}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const removePlaylist = useMutation({
    mutationFn: async (id: number) => {
      const res = await deviceFetch(`/api/playlists?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['library'] }),
  });

  const counts = me.data?.counts;
  const total = library.data?.total || 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <h1 className="text-2xl font-bold">My library</h1>

      {me.data?.user ? (
        <p className="text-sm text-gray-500">
          Signed in as{' '}
          <span className="font-medium">{me.data.user.name || me.data.user.email}</span> ·{' '}
          <Link href="/account" className="underline">
            My account
          </Link>
        </p>
      ) : (
        <p className="text-sm text-gray-500">
          Saved on this device.{' '}
          <Link href="/account/signin" className="underline">
            Sign in
          </Link>{' '}
          to sync across devices.
        </p>
      )}

      <div
        role="tablist"
        aria-label="Library sections"
        className="flex gap-1 border-b border-gray-200 dark:border-gray-800"
      >
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => {
              setTab(t.key);
              setPage(1);
            }}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px flex items-center gap-1.5 ${
              tab === t.key
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <t.icon size={14} aria-hidden />
            {t.label}
            {counts && (
              <span className="text-xs text-gray-400">
                {t.key === 'favourites'
                  ? (counts.favourites || 0).toLocaleString()
                  : t.key === 'recent'
                    ? (counts.recent || 0).toLocaleString()
                    : (counts.playlists || 0).toLocaleString()}
              </span>
            )}
          </button>
        ))}
      </div>

      {library.isLoading && <p className="text-gray-500">Loading…</p>}
      {library.error && (
        <p className="text-red-600 dark:text-red-400" role="alert">
          Could not load your library. Please try again.
        </p>
      )}

      {tab === 'playlists' ? (
        <div className="space-y-2">
          {library.data?.playlists?.length === 0 && (
            <p className="text-gray-500">
              No playlists yet. Add stations to a playlist from any station page.
            </p>
          )}
          {library.data?.playlists?.map((pl: any) => (
            <div
              key={pl.id}
              className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-2"
            >
              <div>
                <p className="font-medium">{pl.name}</p>
                <p className="text-sm text-gray-500">{pl.item_count} stations</p>
              </div>
              <div className="flex gap-2">
                {pl.is_public && pl.share_code && (
                  <Link
                    href={`/shared/${pl.share_code}`}
                    className="inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 underline"
                  >
                    <Share2 size={14} /> View shared link
                  </Link>
                )}
                <button
                  onClick={() => removePlaylist.mutate(pl.id)}
                  aria-label={`Delete playlist ${pl.name}`}
                  className="text-red-600 dark:text-red-400 hover:underline text-sm inline-flex items-center gap-1"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {library.data?.stations?.map((s: any) => (
              <StationCardView key={s.id} station={s} />
            ))}
          </div>
          {!library.isLoading && total === 0 && (
            <p className="text-center py-12 text-gray-500">
              {tab === 'favourites'
                ? 'No favourites yet. Tap the heart on any station.'
                : 'Nothing played yet. Pick a station to get started.'}
            </p>
          )}
        </>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex flex-wrap gap-1 justify-center pt-2">
          {Array.from({ length: Math.min(pages, 15) }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => setPage(n)}
              aria-current={n === page ? 'page' : undefined}
              className={`px-3 py-2 rounded text-sm ${
                n === page
                  ? 'bg-indigo-600 text-white'
                  : 'border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {n}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
