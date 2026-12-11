'use client';

import { use } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { StationCardView } from '@/components/StationCard';
import { usePlayer } from '@/components/PlayerContext';
import { Play, Flag, Share2 } from 'lucide-react';

export default function SharedPlaylistPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const p = usePlayer();

  const { data, isLoading, error } = useQuery({
    queryKey: ['shared-playlist', code],
    queryFn: async () => {
      const res = await fetch(`/api/playlists/shared/${code}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const report = useMutation({
    mutationFn: async (message: string) => {
      const res = await fetch(`/api/playlists/shared/${code}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    },
  });

  const stations = data?.stations || [];
  const playAll = () => {
    if (stations.length > 0) p.play(stations[0]);
  };

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-6">Loading…</div>;
  if (error || !data?.playlist)
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <p>This shared playlist doesn't exist or is no longer public.</p>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{data.playlist.name}</h1>
        {data.playlist.ownerName && (
          <p className="text-sm text-gray-500">by {data.playlist.ownerName}</p>
        )}
        <p className="text-sm text-gray-500">{stations.length} stations</p>
      </div>

      <button
        onClick={playAll}
        disabled={stations.length === 0}
        className="inline-flex items-center gap-2 bg-indigo-600 text-white rounded-full px-6 py-3 font-medium hover:bg-indigo-700 disabled:opacity-50"
      >
        <Play size={18} /> Play all
      </button>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {stations.map((s: any) => (
          <StationCardView key={s.id} station={s} />
        ))}
      </div>
      {stations.length === 0 && <p className="text-gray-500">This playlist is empty so far.</p>}

      <div className="border-t border-gray-200 dark:border-gray-800 pt-4 space-y-2">
        {report.isSuccess ? (
          <p className="text-sm text-green-700 dark:text-green-400" role="status">
            Thank you — your report was received.
          </p>
        ) : (
          <button
            onClick={() => report.mutate('Reported by a listener')}
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:underline"
          >
            <Flag size={14} /> Report this playlist
          </button>
        )}
        <p className="text-xs text-gray-400 flex items-center gap-1">
          <Share2 size={12} aria-hidden /> Shared from Lingua Audio
        </p>
      </div>
    </div>
  );
}
