import { getTopGenres } from '@/lib/catalog';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import SearchBox from '@/components/StationCard';

export const revalidate = 3600;

export default async function GenresIndexPage() {
  const genres = await getTopGenres();

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Genres' }]} />
      <h1 className="text-2xl font-bold">Radio by genre</h1>
      <p className="text-gray-600 dark:text-gray-400">Pick a genre to see its stations.</p>

      <SearchBox />

      <div className="flex flex-wrap gap-2">
        {genres.map((g) => (
          <Link
            key={g.tag}
            href={`/genre/${encodeURIComponent(g.tag)}`}
            className="px-3 py-1.5 rounded-full text-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
          >
            {g.tag} <span className="text-gray-400">{g.station_count}</span>
          </Link>
        ))}
      </div>

      {genres.length === 0 && (
        <p className="text-gray-500">No genres with working stations yet.</p>
      )}
    </div>
  );
}
