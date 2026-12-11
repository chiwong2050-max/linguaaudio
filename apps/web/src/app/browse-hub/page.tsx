import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import { SITE_NAME, urlFor } from '@/lib/site';
import {
  Radio,
  BookOpen,
  Mic,
  Heart,
  Globe,
  Tag,
  Languages,
  Library,
  Sparkles,
} from 'lucide-react';

const FILTER_PARAMS = ['q', 'country', 'genre', 'language', 'sort', 'page'];

/**
 * The unfiltered hub stays indexable; a filtered or paginated variant is noindex
 * because those URLs carry no fixed content.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = FILTER_PARAMS.some((key) => {
    const value = sp[key];
    return Array.isArray(value) ? value.length > 0 : Boolean(value);
  });
  return {
    title: 'Browse everything',
    description: `All the main sections of ${SITE_NAME}: radio by country, genre and language, stories, podcasts and more.`,
    alternates: { canonical: urlFor('/browse-hub') },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

const SECTIONS = [
  {
    href: '/radio',
    label: 'Radio by country',
    desc: 'Live stations from every continent, grouped by country.',
    icon: Globe,
  },
  {
    href: '/genre',
    label: 'Radio by genre',
    desc: 'Music, news, talk, sports and more.',
    icon: Tag,
  },
  {
    href: '/language',
    label: 'Radio by language',
    desc: 'Stations grouped by the language they broadcast in.',
    icon: Languages,
  },
  {
    href: '/stories',
    label: 'Stories',
    desc: 'Free public-domain audiobooks from LibriVox, read by volunteers.',
    icon: BookOpen,
  },
  {
    href: '/podcasts',
    label: 'Podcasts',
    desc: 'Shows from open public feeds, with full source credit.',
    icon: Mic,
  },
  {
    href: '/kindness',
    label: 'Kindness corner',
    desc: 'Short kind reflections and calm listening.',
    icon: Heart,
  },
  {
    href: '/library',
    label: 'My library',
    desc: 'Your favourites, recently played and playlists.',
    icon: Library,
  },
  {
    href: '/search',
    label: 'Search',
    desc: 'Find stations, stories and podcasts by keyword.',
    icon: Radio,
  },
];

export default function BrowseHubPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Browse' }]} />
      <h1 className="text-2xl font-bold">Browse everything</h1>
      <p className="text-gray-600 dark:text-gray-400">
        All the main sections of {SITE_NAME} in one place.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 hover:bg-gray-50 dark:hover:bg-gray-900"
          >
            <s.icon size={20} className="text-indigo-600 dark:text-indigo-400 mb-2" aria-hidden />
            <h2 className="font-semibold">{s.label}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{s.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
