'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import SearchBox, { StationCardView, chipColor } from '@/components/StationCard';
import { useLocale } from '@/components/LocaleContext';
import { BookOpen, Mic, Heart } from 'lucide-react';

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
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-10">
      <section className="space-y-4">
        <h1 className="text-2xl sm:text-3xl font-bold">{t('home.h1')}</h1>
        <p className="text-gray-600 dark:text-gray-400">
          {t('home.lead')}
          {total > 0
            ? ` ${t('home.stationsListed').replace('{count}', total.toLocaleString())}`
            : ''}
        </p>
        <SearchBox />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{t('home.startListening')}</h2>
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
  );
}
