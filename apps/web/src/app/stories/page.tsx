import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import StoriesClient from './StoriesClient';
import { singleParam, getStoriesPage } from '@/lib/content';

// Cache the rendered page briefly; filtered URLs are rendered on demand from
// the same query the client uses after hydration.
export const revalidate = 300;

const linkClass =
  'px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900';

export default async function StoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = singleParam(sp.q);
  const language = singleParam(sp.language);
  const sort = singleParam(sp.sort) || 'az';
  const page = Math.max(1, Number(singleParam(sp.page)) || 1);

  // The same query backs /api/stories, so the server HTML already lists the
  // stories (with links) that the client would fetch after hydration.
  const initialData = await getStoriesPage({ q, language, sort, page });

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Stories' }]} />
      <h1 className="text-2xl font-bold">Stories to listen to</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Free public-domain audiobooks from LibriVox, read by volunteer narrators. All
        family-friendly.
      </p>

      <nav aria-label="Related" className="flex flex-wrap gap-2 text-sm">
        <Link href="/podcasts" className={linkClass}>
          Podcasts
        </Link>
        <Link href="/browse" className={linkClass}>
          Browse radio stations
        </Link>
        <Link href="/language" className={linkClass}>
          Languages
        </Link>
      </nav>

      <StoriesClient initialData={initialData} q={q} language={language} sort={sort} page={page} />
    </div>
  );
}
