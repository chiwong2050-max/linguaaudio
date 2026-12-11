'use client';

import { use, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Play, Pause, ExternalLink } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const EPISODES_PER_PAGE = 20;

export default function PodcastPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [page, setPage] = useState(1);
  const [resumeAt, setResumeAt] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['podcast', slug],
    queryFn: async () => {
      const res = await fetch(`/api/podcasts/${slug}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const podcast = data?.podcast;
  const episodes = data?.episodes || [];
  const totalPages = Math.max(1, Math.ceil(episodes.length / EPISODES_PER_PAGE));
  const pageEpisodes = episodes.slice((page - 1) * EPISODES_PER_PAGE, page * EPISODES_PER_PAGE);

  // Restore saved episode + position on mount
  useEffect(() => {
    if (!data?.podcast) return;
    try {
      const savedEp = localStorage.getItem(`la-podcast-${slug}`);
      const savedPos = localStorage.getItem(`la-podcast-${slug}-pos`);
      if (savedEp) {
        setCurrent(Number(savedEp));
        if (savedPos) setResumeAt(Number(savedPos));
      }
    } catch {}
  }, [data, slug]);

  // Save position every 5 seconds while playing
  useEffect(() => {
    if (current === null || !playing) return;
    const t = setInterval(() => {
      try {
        localStorage.setItem(`la-podcast-${slug}-pos`, String(audioRef.current?.currentTime || 0));
      } catch {}
    }, 5000);
    return () => clearInterval(t);
  }, [current, playing, slug]);

  const playEp = (ep: any, startAt = 0) => {
    if (!ep.audio_url) {
      alert("This episode's audio is not available yet.");
      return;
    }
    setCurrent(ep.id);
    try {
      localStorage.setItem(`la-podcast-${slug}`, String(ep.id));
    } catch {}
    const a = audioRef.current;
    if (a) {
      a.src = ep.audio_url;
      a.playbackRate = rate;
      a.currentTime = startAt;
      a.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-6">Loading…</div>;
  if (!podcast) return <div className="max-w-3xl mx-auto px-4 py-6">Podcast not found.</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <div className="flex gap-4 items-start">
        {podcast.artwork_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={podcast.artwork_url} alt="" className="w-20 h-20 rounded-xl object-cover" />
        )}
        <div>
          <h1 className="text-2xl font-bold">{podcast.title}</h1>
          <p className="text-gray-500 dark:text-gray-400">{podcast.publisher}</p>
          {podcast.category && <p className="text-sm text-gray-400">{podcast.category}</p>}
        </div>
      </div>

      {podcast.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400">{podcast.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={toggle}
          disabled={current === null}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white rounded-full px-6 py-3 font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {current !== null ? (playing ? 'Pause' : 'Resume') : 'Pick an episode'}
        </button>
        <label className="text-sm flex items-center gap-2">
          Speed
          <select
            value={rate}
            onChange={(e) => {
              const r = Number(e.target.value);
              setRate(r);
              if (audioRef.current) audioRef.current.playbackRate = r;
            }}
            className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-transparent text-sm"
          >
            {SPEEDS.map((r) => (
              <option key={r} value={r}>
                {r}x
              </option>
            ))}
          </select>
        </label>
      </div>

      {current !== null && resumeAt > 0 && !playing && (
        <p className="text-sm text-amber-700 dark:text-amber-400">Resuming where you left off.</p>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Episodes</h2>
        {episodes.length === 0 && (
          <p className="text-sm text-gray-500">Episodes are being prepared for this show.</p>
        )}
        <ul className="divide-y divide-gray-200 dark:divide-gray-800 border border-gray-200 dark:border-gray-800 rounded-xl">
          {pageEpisodes.map((ep: any) => (
            <li key={ep.id}>
              <button
                onClick={() => playEp(ep)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 ${
                  current === ep.id ? 'bg-indigo-50 dark:bg-indigo-950' : ''
                }`}
              >
                <span className="text-sm font-medium block">{ep.title}</span>
                <span className="text-xs text-gray-400 flex gap-2">
                  {ep.published_at && <EpisodeDate date={ep.published_at} />}
                  {ep.duration_seconds ? `${Math.round(ep.duration_seconds / 60)} min` : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {totalPages > 1 && (
          <nav aria-label="Episode pages" className="flex flex-wrap gap-1 justify-center pt-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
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
      </section>

      <p className="text-xs text-gray-500 flex items-center gap-1">
        Audio streams from the original publisher — we never rehost it. Source:{' '}
        <a
          href={podcast.source_url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="underline inline-flex items-center gap-1"
        >
          original show page <ExternalLink size={12} />
        </a>
      </p>

      <audio ref={audioRef} onEnded={() => setPlaying(false)} preload="none" />
    </div>
  );
}

function EpisodeDate({ date }: { date: string }) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    setLabel(new Date(date).toLocaleDateString());
  }, [date]);
  if (!label) return null;
  return <span>{label}</span>;
}
