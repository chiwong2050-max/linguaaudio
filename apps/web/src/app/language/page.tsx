import { getTopLanguages } from '@/lib/catalog';
import { LANGUAGE_GUIDE_LINKS } from '@/lib/languageGuides';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import SearchBox from '@/components/StationCard';

export const revalidate = 3600;

export default async function LanguagesIndexPage() {
  const languages = await getTopLanguages();

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Languages' }]} />
      <h1 className="text-2xl font-bold">Radio by language</h1>
      <p className="text-gray-600 dark:text-gray-400">Pick a language to see its stations.</p>

      <SearchBox />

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

      {languages.length === 0 && (
        <p className="text-gray-500">No languages with working stations yet.</p>
      )}

      {LANGUAGE_GUIDE_LINKS.length > 0 && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Language guides:{' '}
          {LANGUAGE_GUIDE_LINKS.map((link, i) => (
            <span key={link.href}>
              {i > 0 && ' · '}
              <Link
                href={link.href}
                className="underline hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {link.label}
              </Link>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
