'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowUp, ArrowDown, Trash2, Share2, Check, Pencil } from 'lucide-react';
import { deviceFetch } from '@/utils/device';

export default function PlaylistManagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const qc = useQueryClient();
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['playlist', id],
    queryFn: async () => {
      const res = await deviceFetch(`/api/playlists?id=${id}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const patch = useMutation({
    mutationFn: async (body: object) => {
      const res = await deviceFetch('/api/playlists', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playlistId: Number(id), ...body }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${res.status}`);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['playlist', id] }),
  });

  const pl = data?.playlist;
  const items = data?.items || [];

  const move = (index: number, dir: -1 | 1) => {
    const next = [...items];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    patch.mutate({ order: next.map((i: any) => i.id) });
  };

  const shareUrl =
    pl?.share_code && pl?.is_public
      ? `${typeof window !== 'undefined' ? window.location.origin : ''}/shared/${pl.share_code}`
      : null;

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-6">Loading…</div>;
  if (error || !pl)
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <p>Playlist not found (or it belongs to another device/account).</p>
        <Link href="/library" className="underline text-indigo-600 dark:text-indigo-400">
          Back to my library
        </Link>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      {renaming ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            patch.mutate({ name: newName }, { onSuccess: () => setRenaming(false) });
          }}
          className="flex gap-2"
        >
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
            aria-label="Playlist name"
            className="flex-1 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm"
          />
          <button type="submit" className="bg-indigo-600 text-white rounded-full px-4 py-2 text-sm">
            Save
          </button>
        </form>
      ) : (
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">{pl.name}</h1>
          <button
            onClick={() => {
              setNewName(pl.name);
              setRenaming(true);
            }}
            aria-label="Rename playlist"
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <Pencil size={16} />
          </button>
        </div>
      )}
      <p className="text-sm text-gray-500">{items.length} stations · limit 50</p>

      {/* Share controls */}
      <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 space-y-2">
        <div className="flex items-center gap-2">
          <Share2 size={16} aria-hidden />
          <span className="text-sm font-medium">Share</span>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={pl.is_public}
            onChange={(e) => patch.mutate({ isPublic: e.target.checked })}
          />
          Make this playlist public (read-only share link)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={pl.show_owner_name}
            onChange={(e) => patch.mutate({ showOwnerName: e.target.checked })}
            disabled={!pl.is_public}
          />
          Show my name on the shared page
        </label>
        {shareUrl && (
          <div className="flex items-center gap-2 pt-1">
            <code className="text-xs bg-gray-100 dark:bg-gray-800 rounded px-2 py-1 overflow-x-auto">
              {shareUrl}
            </code>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(shareUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="text-sm text-indigo-600 dark:text-indigo-400 underline inline-flex items-center gap-1"
            >
              {copied ? <Check size={14} /> : null} {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
        )}
      </div>

      {/* Items with reorder and remove */}
      <div className="space-y-2">
        {items.length === 0 && <p className="text-gray-500">No stations yet.</p>}
        {items.map((s: any, i: number) => (
          <div
            key={s.id}
            className="border border-gray-200 dark:border-gray-800 rounded-xl p-3 flex items-center gap-2"
          >
            <div className="flex flex-col">
              <button
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label={`Move ${s.name} up`}
                className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
              >
                <ArrowUp size={14} />
              </button>
              <button
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                aria-label={`Move ${s.name} down`}
                className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
              >
                <ArrowDown size={14} />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <Link href={`/station/${s.slug}`} className="font-medium text-sm hover:underline">
                {s.name}
              </Link>
              <p className="text-xs text-gray-500">{s.country || 'Unknown'}</p>
            </div>
            <button
              onClick={() => patch.mutate({ removeItemId: s.id })}
              aria-label={`Remove ${s.name} from playlist`}
              className="text-red-600 dark:text-red-400 hover:underline text-sm inline-flex items-center gap-1"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
