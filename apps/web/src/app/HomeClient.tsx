'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import SearchBox, { StationCardView, chipColor } from '@/components/StationCard';
import { useLocale } from '@/components/LocaleContext';
import { BookOpen, Mic, Heart } from 'lucide-react';
import HomeRadio from './HomeRadio';
import './gb33-lingua.css';
import './vwc-visuals.css';

type Taxon = { code?: string; name: string; tag?: string; station_count: number };
type GenreTaxon = { tag: string; station_count: number };

type HomeClientProps = {
  initialFeatured?: any[];
  initialCountries?: Taxon[];
  initialGenres?: GenreTaxon[];
  initialLanguages?: Taxon[];
};

export default function HomeClient({
  initialFeatured = [],
  initialCountries = [],
  initialGenres = [],
  initialLanguages = [],
}: HomeClientProps) {
  const { locale, t } = useLocale();

  const featured = useQuery<{ stations: any[] }>({
    queryKey: ['featured'],
    initialData: { stations: initialFeatured },
    queryFn: async () => {
      const res = await fetch('/api/featured');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  // Stations broadcasting in the visitor's interface language
  const inLang = useQuery<{ stations: any[] }>({
    queryKey: ['stations-in-language', locale],
    queryFn: async () => {
      const res = await fetch(`/api/stations?language=${encodeURIComponent(locale)}&sort=popular`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const countries = useQuery<{ items: Taxon[] }>({
    queryKey: ['countries'],
    initialData: { items: initialCountries },
    queryFn: async () => {
      const res = await fetch('/api/taxonomy?type=countries');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const genres = useQuery<{ items: GenreTaxon[] }>({
    queryKey: ['genres'],
    initialData: { items: initialGenres },
    queryFn: async () => {
      const res = await fetch('/api/taxonomy?type=genres');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const languages = useQuery<{ items: Taxon[] }>({
    queryKey: ['languages'],
    initialData: { items: initialLanguages },
    queryFn: async () => {
      const res = await fetch('/api/taxonomy?type=languages');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const total = countries.data?.items?.reduce((a, c) => a + c.station_count, 0) || 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 space-y-4">
      <section className="space-y-2 vwc-hero">
        <img className="vwc-hero-img" src="/assets/visuals/hero.jpg" alt="Red vintage portable radio" width={1200} height={600} fetchPriority="high" decoding="async" />
        <h1 className="text-2xl sm:text-3xl font-bold">{t('home.h1')}</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('home.lead')}
          {total > 0
            ? ` ${t('home.stationsListed').replace('{count}', total.toLocaleString())}`
            : ''}
        </p>
        <SearchBox />
      </section>

      {/* visual-waveC-20261228 photo category cards */}
      <nav className="vwc-cards" aria-label="Start listening by type">
        <Link href="/language/english" className="vwc-card"><img src="/assets/visuals/radio.jpg" alt="Vintage radio dial in a car dashboard" width={640} height={435} loading="lazy" decoding="async" /><span className="vwc-label">📻 Live radio</span></Link>
        <Link href="/stories" className="vwc-card"><img src="/assets/visuals/stories.jpg" alt="Open book with pages folded into a heart" width={640} height={426} loading="lazy" decoding="async" /><span className="vwc-label">📖 Stories</span></Link>
        <Link href="/podcasts" className="vwc-card"><img src="/assets/visuals/podcasts.jpg" alt="Studio condenser microphone" width={640} height={424} loading="lazy" decoding="async" /><span className="vwc-label">🎙️ Podcasts</span></Link>
        <Link href="/language/spanish" className="vwc-card"><img src="/assets/visuals/listen.jpg" alt="Woman listening with headphones" width={640} height={426} loading="lazy" decoding="async" /><span className="vwc-label">Spanish radio</span></Link>
        <Link href="/language/french" className="vwc-card"><img src="/assets/visuals/music.jpg" alt="Woman wearing headphones listening to music" width={640} height={471} loading="lazy" decoding="async" /><span className="vwc-label">French radio</span></Link>
        <Link href="/genre/jazz" className="vwc-card"><img src="/assets/visuals/radio.jpg" alt="Retro radio on a wooden surface" width={640} height={435} loading="lazy" decoding="async" /><span className="vwc-label">🎷 Jazz radio</span></Link>
      </nav>

      <HomeRadio languages={languages.data?.items ?? initialLanguages} />

      <details className="gb33-drawer">
        <summary>{t('home.startListening')}</summary>
        <div className="gb33-drawer-body">
      <section className="space-y-3">
        <h2 className="text-xl font-semibold sr-only">{t('home.startListening')}</h2>
        {featured.isLoading && <p className="text-gray-500">{t('home.loadingStations')}</p>}
        {featured.data?.stations?.length === 0 && (
          <p className="text-gray-500">{t('home.noStations')}</p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {featured.data?.stations?.map((s) => (
            <StationCardView key={s.id} station={s} />
          ))}
        </div>
      </section>
        </div>
      </details>

      <details className="gb33-drawer">
        <summary>{t('home.inYourLanguage')} · {t('home.browseCountry')} · {t('home.browseGenre')} · {t('home.browseLanguage')}</summary>
        <div className="gb33-drawer-body space-y-6">
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{t('home.inYourLanguage')}</h2>
        {inLang.data?.stations?.length === 0 && (
          <p className="text-gray-500 text-sm">{t('home.noStationsInLanguage')}</p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {inLang.data?.stations?.slice(0, 4).map((s: any) => (
            <StationCardView key={s.id} station={s} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{t('home.browseCountry')}</h2>
        <div className="flex flex-wrap gap-2">
          {countries.data?.items?.slice(0, 24).map((c) => (
            <Link
              key={c.code}
              href={`/radio/${(c.code || '').toLowerCase()}`}
              className={`px-3 py-1.5 rounded-full text-sm ${chipColor(c.name)}`}
            >
              {c.name} <span className="opacity-60">{c.station_count}</span>
            </Link>
          ))}
        </div>
        <Link href="/radio" className="text-sm underline text-indigo-600 dark:text-indigo-400">
          {t('home.allCountries')}
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{t('home.browseGenre')}</h2>
        <div className="flex flex-wrap gap-2">
          {genres.data?.items?.slice(0, 18).map((g) => (
            <Link
              key={g.tag}
              href={`/genre/${encodeURIComponent(g.tag)}`}
              className={`px-3 py-1.5 rounded-full text-sm ${chipColor(g.tag)}`}
            >
              {g.tag} <span className="opacity-60">{g.station_count}</span>
            </Link>
          ))}
        </div>
        <Link href="/genre" className="text-sm underline text-indigo-600 dark:text-indigo-400">
          {t('home.allGenres')}
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{t('home.browseLanguage')}</h2>
        <div className="flex flex-wrap gap-2">
          {languages.data?.items?.slice(0, 18).map((l) => (
            <Link
              key={l.name}
              href={`/language/${encodeURIComponent(l.name.toLowerCase().replace(/\s+/g, '-'))}`}
              className={`px-3 py-1.5 rounded-full text-sm ${chipColor(l.name)}`}
            >
              {l.name} <span className="opacity-60">{l.station_count}</span>
            </Link>
          ))}
        </div>
        <Link href="/language" className="text-sm underline text-indigo-600 dark:text-indigo-400">
          {t('home.allLanguages')}
        </Link>
      </section>

        </div>
      </details>

      <details className="gb33-drawer">
        <summary>{t('home.storiesCardTitle')} · {t('home.podcastsCardTitle')} · {t('home.videosTileTitle')}</summary>
        <div className="gb33-drawer-body space-y-6">
      <section className="grid sm:grid-cols-2 gap-4">
        <Link
          href="/stories"
          className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:bg-gray-50 dark:hover:bg-gray-900"
        >
          <BookOpen className="text-indigo-600 dark:text-indigo-400 mb-2" aria-hidden />
          <h2 className="font-semibold text-lg">{t('home.storiesCardTitle')}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('home.storiesCardText')}</p>
        </Link>
        <Link
          href="/podcasts"
          className="border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:bg-gray-50 dark:hover:bg-gray-900"
        >
          <Mic className="text-indigo-600 dark:text-indigo-400 mb-2" aria-hidden />
          <h2 className="font-semibold text-lg">{t('home.podcastsCardTitle')}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('home.podcastsCardText')}</p>
        </Link>
      </section>

      <section className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-5">
        <h2 className="font-semibold text-lg flex items-center gap-2">
          <Heart size={18} className="text-amber-600" aria-hidden /> {t('home.kindnessTitle')}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{t('home.kindnessText')}</p>
        <Link
          href="/kindness"
          className="text-sm underline text-indigo-600 dark:text-indigo-400 mt-2 inline-block"
        >
          {t('home.visitKindness')}
        </Link>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <Link
          href="/videos"
          className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 hover:bg-gray-50 dark:hover:bg-gray-900"
        >
          <video className="h-12 w-auto text-indigo-600 dark:text-indigo-400 mb-2" aria-hidden />
          <h2 className="font-semibold text-lg">{t('home.videosTileTitle')}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('home.videosTileText')}</p>
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{t('home.videosTitle')}</h2>
        <p className="text-gray-600 dark:text-gray-400">{t('home.videosBody')}</p>
        <Link
          href="/videos"
          className="inline-flex items-center gap-1 rounded border border-indigo-600 text-indigo-600 dark:text-indigo-400 px-3 py-1 text-sm hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-400 dark:hover:text-white"
        >
          {t('home.videosLink')}
        </Link>
      </section>
        </div>
      </details>
    </div>
  );
}
