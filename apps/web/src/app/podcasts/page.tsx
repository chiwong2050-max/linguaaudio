import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import PodcastsClient from './PodcastsClient';
import { singleParam, getPodcastsPage } from '@/lib/content';

// Cache the rendered page briefly; filtered URLs are rendered on demand from
// the same query the client uses after hydration.
export const revalidate = 300;

const linkClass =
  'px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900';

export default async function PodcastsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = singleParam(sp.q);
  const category = singleParam(sp.category);
  const page = Math.max(1, Number(singleParam(sp.page)) || 1);

  // The same query backs /api/podcasts, so the server HTML already lists the
  // shows (with links) that the client would fetch after hydration.
  const initialData = await getPodcastsPage({ q, category, page });

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Podcasts' }]} />
      <h1 className="text-2xl font-bold">Podcasts</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Shows from open public feeds, with full source credit. Audio always streams from the
        original publisher.
      </p>

      <nav aria-label="Related" className="flex flex-wrap gap-2 text-sm">
        <Link href="/stories" className={linkClass}>
          Stories
        </Link>
        <Link href="/browse" className={linkClass}>
          Browse radio stations
        </Link>
        <Link href="/language" className={linkClass}>
          Languages
        </Link>
      </nav>

      <PodcastsClient initialData={initialData} q={q} category={category} page={page} />
    </div>
  );
}
