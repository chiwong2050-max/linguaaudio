'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePlayer, PlayerStation } from './PlayerContext';
import { useLocale } from './LocaleContext';
import { deviceFetch } from '@/utils/device';
import { Play, Heart, Search, Mic } from 'lucide-react';

export type StationCard = {
  id: number;
  slug: string;
  name: string;
  favicon?: string | null;
  country?: string | null;
  countrycode?: string | null;
  tags?: string | null;
  bitrate?: number | null;
  votes?: number | null;
};

const chipColors = [
  'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200',
  'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
];

export function chipColor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return chipColors[Math.abs(h) % chipColors.length];
}

export function StationCardView({ station }: { station: StationCard }) {
  const p = usePlayer();
  const { t } = useLocale();
  const [fav, setFav] = useState(false);
  const tags = (station.tags || '').split(',').filter(Boolean).slice(0, 3);

  const toggleFav = async () => {
    setFav((f) => !f);
    try {
      await deviceFetch('/api/favourites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stationId: station.id }),
      });
    } catch {}
  };

  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex flex-col gap-2">
      <div className="flex items-start gap-3">
        {station.favicon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={station.favicon}
            alt={`${station.name} radio logo`}
            width={48}
            height={48}
            loading="lazy"
            decoding="async"
            className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
            onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
          />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-300 flex-shrink-0">
            {station.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <Link
            href={`/station/${station.slug}`}
            className="font-medium hover:underline block truncate"
          >
            {station.name}
          </Link>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {station.country || t('station.unknownCountry')}
            {station.bitrate ? ` · ${station.bitrate} kbps` : ''}
          </p>
        </div>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.map((t) => (
            <span key={t} className={`text-xs px-2 py-0.5 rounded-full ${chipColor(t)}`}>
              {t.trim()}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2 mt-auto">
        <button
          onClick={() => p.play(station as PlayerStation)}
          className="flex-1 inline-flex items-center justify-center gap-1 bg-indigo-600 text-white rounded-full px-4 py-2.5 text-sm font-medium hover:bg-indigo-700"
        >
          <Play size={16} /> {t('player.play')}
        </button>
        <button
          onClick={toggleFav}
          aria-label={fav ? t('station.removeFavourite') : t('station.addFavourite')}
          aria-pressed={fav}
          className="p-2.5 rounded-full border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <Heart size={16} className={fav ? 'fill-red-500 text-red-500' : ''} />
        </button>
      </div>
    </div>
  );
}

export function SearchBox() {
  const { locale, t } = useLocale();
  const [q, setQ] = useState('');
  const [listening, setListening] = useState(false);

  const startVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      alert(t('search.voiceUnsupported'));
      return;
    }
    const rec = new SR();
    rec.lang = locale;
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (e: any) => {
      setQ(e.results[0][0].transcript);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <form action="/search" className="flex gap-2 w-full">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          aria-hidden
        />
        <input
          type="search"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('search.placeholder')}
          aria-label={t('search.aria')}
          className="w-full border border-gray-300 dark:border-gray-700 rounded-full pl-10 pr-24 py-3 bg-transparent"
        />
        <button
          type="button"
          onClick={startVoice}
          aria-label={t('search.voice')}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <Mic size={18} className={listening ? 'text-red-500' : ''} />
        </button>
      </div>
      <button
        type="submit"
        className="bg-indigo-600 text-white rounded-full px-6 py-3 font-medium hover:bg-indigo-700"
      >
        {listening ? t('search.listening') : t('search.button')}
      </button>
    </form>
  );
}

// Default export kept so existing `import SearchBox from '@/components/StationCard'`
// call sites (HomeClient, genre/language/radio pages) keep working.
export default SearchBox;
