import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import SearchBox, { StationCardView } from '@/components/StationCard';
import RadioClient from './RadioClient';
import {
  getContinents,
  getFeaturedStations,
  getTopCountries,
  getTopLanguages,
} from '@/lib/catalog';

// Revalidate so the server-rendered stations, countries and languages stay
// fresh while the page is still served from cache.
export const revalidate = 300;

export default async function RadioIndexPage() {
  const [continents, stations, countries, languages] = await Promise.all([
    getContinents(),
    getFeaturedStations(12),
    getTopCountries(24),
    getTopLanguages(18),
  ]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Radio' }]} />
      <h1 className="text-2xl font-bold">Radio by country</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Pick a continent, then a country. Counts show working stations.
      </p>

      <SearchBox />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Popular stations</h2>
        {stations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {stations.map((s) => (
              <StationCardView key={s.id} station={s} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No stations with working streams yet.</p>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Browse by country</h2>
        <div className="flex flex-wrap gap-2">
          {countries.map((c) => (
            <Link
              key={c.code}
              href={`/radio/${c.code.toLowerCase()}`}
              className="px-3 py-1.5 rounded-full text-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
            >
              {c.name} <span className="text-gray-400">{c.station_count}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Browse by language</h2>
        <div className="flex flex-wrap gap-2">
          {languages.map((l) => (
            <Link
              key={l.name}
              href={`/language/${encodeURIComponent(l.name.toLowerCase().replace(/\s+/g, '-'))}`}
              className="px-3 py-1.5 rounded-full text-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
            >
              {l.name} <span className="text-gray-400">{l.station_count}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">All continents and countries</h2>
        <RadioClient initialContinents={continents} />
      </section>
    </div>
  );
}
