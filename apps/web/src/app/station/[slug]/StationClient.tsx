'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { usePlayer } from '@/components/PlayerContext';
import { StationCardView, chipColor } from '@/components/StationCard';
import { deviceFetch } from '@/utils/device';
import Breadcrumbs from '@/components/Breadcrumbs';
import { stationIntro } from '@/lib/stationSeo';
import { Play, Heart, Share2, ExternalLink, Flag, ListPlus, Globe } from 'lucide-react';

const FLAGS: Record<string, string> = {
  AU: '🇦🇺',
  US: '🇺🇸',
  GB: '🇬🇧',
  NZ: '🇳🇿',
  CA: '🇨🇦',
  FR: '🇫🇷',
  DE: '🇩🇪',
  IT: '🇮🇹',
  ES: '🇪🇸',
  BR: '🇧🇷',
  JP: '🇯🇵',
  IN: '🇮🇳',
  ZA: '🇿🇦',
  MX: '🇲🇽',
  NL: '🇳🇱',
  SE: '🇸🇪',
  NO: '🇳🇴',
  DK: '🇩🇰',
  FI: '🇫🇮',
  PL: '🇵🇱',
  PT: '🇵🇹',
  RU: '🇷🇺',
  CN: '🇨🇳',
  KR: '🇰🇷',
  AR: '🇦🇷',
  CL: '🇨🇱',
  CO: '🇨🇴',
  IE: '🇮🇪',
  AT: '🇦🇹',
  CH: '🇨🇭',
  BE: '🇧🇪',
  GR: '🇬🇷',
  TR: '🇹🇷',
  IL: '🇮🇱',
  AE: '🇦🇪',
  TH: '🇹🇭',
  VN: '🇻🇳',
  PH: '🇵🇭',
  ID: '🇮🇩',
  MY: '🇲🇾',
  SG: '🇸🇬',
  HK: '🇭🇰',
};

function flagFor(code?: string | null) {
  if (!code || code.length !== 2) return '';
  if (FLAGS[code.toUpperCase()]) return FLAGS[code.toUpperCase()];
  // Regional indicator symbols from ISO code
  try {
    return String.fromCodePoint(
      ...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)
    );
  } catch {
    return '';
  }
}

type StationClientData = {
  station: any;
  similar?: any[];
  moreFromCountry?: any[];
};

function languageHubHref(language: string) {
  return `/language/${encodeURIComponent(language.trim().toLowerCase().replace(/\s+/g, '-'))}`;
}

export default function StationClient({
  slug,
  initialData,
  pageUrl,
  intro,
  children,
}: {
  slug: string;
  initialData?: StationClientData;
  pageUrl?: string;
  /** Longer editorial intro for stations with a guide, replacing the one-liner. */
  intro?: string;
  /** Extra server-rendered sections (station guide), shown above related stations. */
  children?: React.ReactNode;
}) {
  const p = usePlayer();

  const { data, isLoading, error } = useQuery({
    queryKey: ['station', slug],
    initialData,
    queryFn: async () => {
      const res = await fetch(`/api/stations/${slug}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const [favs, setFavs] = useState<number[]>([]);
  useEffect(() => {
    try {
      setFavs(JSON.parse(localStorage.getItem('la-favs') || '[]'));
    } catch {
      setFavs([]);
    }
  }, []);
  const isFav = (id: number) => favs.includes(id);
  const toggleFav = (id: number) => {
    setFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        localStorage.setItem('la-favs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const [copied, setCopied] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistState, setPlaylistState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const addToPlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!station) return;
    setPlaylistState('saving');
    try {
      const res = await deviceFetch('/api/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: playlistName, stationId: station.id }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setPlaylistState('saved');
      setPlaylistName('');
    } catch {
      setPlaylistState('error');
    }
  };

  const station = data?.station;
  const tags = (station?.tags || '').split(',').filter(Boolean).slice(0, 6);
  const flag = flagFor(station?.countrycode);
  const languages = (station?.language || '')
    .split(',')
    .map((l: string) => l.trim())
    .filter(Boolean)
    .slice(0, 3);

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-6">Loading…</div>;
  if (error || !station)
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <p>Station not found.</p>
        <Link href="/browse" className="underline text-indigo-600 dark:text-indigo-400">
          Browse all stations
        </Link>
      </div>
    );

  const countryHubHref = station.countrycode
    ? `/radio/${station.countrycode.toLowerCase()}`
    : '/radio';
  const description = intro || stationIntro(station);
  let sourceHost = 'station website';
  if (station.homepage) {
    try {
      sourceHost = new URL(station.homepage).hostname.replace(/^www\./, '');
    } catch {
      sourceHost = station.homepage;
    }
  }
  const stationUrl = pageUrl || `/station/${station.slug}`;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <Breadcrumbs
        items={[
          { href: '/', label: 'Home' },
          ...(station.countrycode
            ? [
                {
                  href: `/radio/${station.countrycode.toLowerCase()}`,
                  label: station.country || 'Radio',
                },
              ]
            : [{ href: '/radio', label: 'Radio' }]),
          { label: station.name },
        ]}
      />
      {/* JSON-LD with only real fields */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'RadioStation',
            name: station.name,
            url: stationUrl,
            ...(station.homepage ? { sameAs: station.homepage } : {}),
            ...(station.country ? { areaServed: station.country } : {}),
            ...(station.favicon ? { image: station.favicon } : {}),
          }),
        }}
      />

      <div className="flex items-start gap-4">
        {station.favicon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={station.favicon}
            alt={`${station.name} radio logo`}
            width={80}
            height={80}
            className="w-20 h-20 rounded-xl object-cover"
            onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
          />
        ) : null}
        {!station.favicon && (
          <div className="w-20 h-20 rounded-xl bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-2xl font-bold text-indigo-600 dark:text-indigo-300">
            {station.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">{station.name}</h1>
          <p className="text-gray-500 dark:text-gray-400 flex items-center gap-1 flex-wrap">
            {flag && <span aria-hidden>{flag}</span>}
            {station.countrycode ? (
              <Link href={countryHubHref} className="hover:underline">
                {station.country || 'Unknown'}
              </Link>
            ) : (
              <span>{station.country || 'Unknown'}</span>
            )}
            {station.state ? ` · ${station.state}` : ''}
          </p>
          {languages.length > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 flex-wrap">
              <Globe size={12} aria-hidden />
              {languages.map((lang: string, i: number) => (
                <span key={lang} className="inline-flex items-center gap-1">
                  {i > 0 && <span aria-hidden>,</span>}
                  <Link href={languageHubHref(lang)} className="hover:underline">
                    {lang}
                  </Link>
                </span>
              ))}
            </p>
          )}
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {station.codec ? `${station.codec}` : ''}
            {station.bitrate ? ` · ${station.bitrate} kbps` : ''}
            {` · ${station.votes || 0} votes`}
          </p>
        </div>
      </div>

      <p className="text-gray-700 dark:text-gray-300">{description}</p>

      {station.homepage && (
        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
          <span className="font-medium">Source:</span>{' '}
          <a
            href={station.homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            {sourceHost}
          </a>
        </p>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((t: string) => (
            <Link
              key={t}
              href={`/genre/${encodeURIComponent(t.trim())}`}
              className={`px-3 py-1 rounded-full text-sm ${chipColor(t)}`}
            >
              {t.trim()}
            </Link>
          ))}
        </div>
      )}

      {/* Big Play button as the main action */}
      <button
        onClick={() => p.play(station)}
        className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 text-white rounded-full px-8 py-4 text-lg font-semibold hover:bg-indigo-700"
      >
        <Play size={22} /> Play {station.name}
      </button>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => toggleFav(station.id)}
          aria-pressed={isFav(station.id)}
          className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-700 rounded-full px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <Heart size={16} className={isFav(station.id) ? 'fill-red-500 text-red-500' : ''} />
          {isFav(station.id) ? 'Favourited' : 'Favourite'}
        </button>
        <button
          onClick={() => setShowPlaylist((s) => !s)}
          aria-expanded={showPlaylist}
          className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-700 rounded-full px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <ListPlus size={16} /> Add to playlist
        </button>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-700 rounded-full px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <Share2 size={16} /> {copied ? 'Copied!' : 'Share'}
        </button>
        {station.homepage && (
          <a
            href={station.homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-700 rounded-full px-4 py-3 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <ExternalLink size={16} /> Website
          </a>
        )}
      </div>

      {showPlaylist && (
        <form
          onSubmit={addToPlaylist}
          className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 space-y-2"
        >
          <label htmlFor="playlist-name" className="text-sm font-medium">
            Playlist name
          </label>
          <input
            id="playlist-name"
            value={playlistName}
            onChange={(e) => setPlaylistName(e.target.value)}
            required
            placeholder="e.g. Morning commute"
            className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-transparent text-sm"
          />
          {playlistState === 'saved' && (
            <p className="text-sm text-green-700 dark:text-green-400">Added to your playlist.</p>
          )}
          {playlistState === 'error' && (
            <p className="text-sm text-red-600 dark:text-red-400">
              Could not save. Please try again.
            </p>
          )}
          <button
            type="submit"
            disabled={playlistState === 'saving'}
            className="bg-indigo-600 text-white rounded-full px-4 py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {playlistState === 'saving' ? 'Saving…' : 'Save'}
          </button>
        </form>
      )}

      {children}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">More stations like this</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {data.similar?.map((s: any) => (
            <StationCardView key={s.id} station={s} />
          ))}
          {data.similar?.length === 0 && (
            <p className="text-sm text-gray-500">No similar stations found yet.</p>
          )}
        </div>
      </section>

      {data.moreFromCountry?.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">More from {station.country || 'this country'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.moreFromCountry.map((s: any) => (
              <StationCardView key={s.id} station={s} />
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-gray-200 dark:border-gray-800 pt-4">
        <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <Flag size={16} aria-hidden /> Report a problem with this station
        </h2>
        <ReportForm stationId={station.id} />
      </section>
    </div>
  );
}

function ReportForm({ stationId }: { stationId: number }) {
  const [type, setType] = useState('not-playing');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stationId, type, message }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState('sent');
    } catch {
      setState('error');
    }
  };

  if (state === 'sent')
    return (
      <p className="text-sm text-green-700 dark:text-green-400" role="status">
        Thank you — your report was received. Our team will check this station.
      </p>
    );

  return (
    <form onSubmit={send} className="space-y-2">
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        aria-label="Problem type"
        className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm"
      >
        <option value="not-playing">Not playing</option>
        <option value="wrong-info">Wrong name or country</option>
        <option value="offensive">Offensive content</option>
        <option value="takedown">Takedown request</option>
      </select>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={2}
        placeholder="Tell us more (optional)"
        aria-label="Problem details"
        className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-transparent text-sm"
      />
      {state === 'error' && (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          Sorry, sending failed. Please try again.
        </p>
      )}
      <button
        type="submit"
        disabled={state === 'sending'}
        className="border border-gray-300 dark:border-gray-700 rounded-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50"
      >
        {state === 'sending' ? 'Sending…' : 'Send report'}
      </button>
    </form>
  );
}
