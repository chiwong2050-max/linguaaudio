import sql from '@/app/api/utils/sql';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import PodcastPlayer from './PodcastPlayer';
import type { Episode } from './PodcastPlayer';

export const revalidate = 300;

async function getPodcast(slug: string) {
  try {
    const rows = await sql`SELECT * FROM podcasts WHERE slug = ${slug} LIMIT 1`;
    return rows[0] || null;
  } catch {
    return null;
  }
}

async function getEpisodes(podcastId: number): Promise<Episode[]> {
  try {
    return (await sql`SELECT * FROM podcast_episodes WHERE podcast_id = ${podcastId} ORDER BY published_at DESC LIMIT 50`) as Episode[];
  } catch {
    return [];
  }
}

async function getMorePodcasts(excludeId: number) {
  try {
    return await sql`
      SELECT id, slug, title, publisher, artwork_url FROM podcasts
      WHERE id <> ${excludeId} AND explicit = false
      ORDER BY LOWER(title) ASC LIMIT 8`;
  } catch {
    return [];
  }
}

export default async function PodcastPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const podcast = await getPodcast(slug);
  if (!podcast) notFound();

  const [episodes, morePodcasts] = await Promise.all([
    getEpisodes(podcast.id),
    getMorePodcasts(podcast.id),
  ]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <Breadcrumbs
        items={[
          { href: '/', label: 'Home' },
          { href: '/podcasts', label: 'Podcasts' },
          { label: podcast.title },
        ]}
      />
      <div className="flex gap-4 items-start">
        {podcast.artwork_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={podcast.artwork_url}
            alt={`${podcast.title} podcast artwork`}
            width={80}
            height={80}
            className="w-20 h-20 rounded-xl object-cover"
          />
        )}
        <div>
          <h1 className="text-2xl font-bold">{podcast.title}</h1>
          <p className="text-gray-500 dark:text-gray-400">{podcast.publisher}</p>
          {podcast.category && <p className="text-sm text-gray-400">{podcast.category}</p>}
        </div>
      </div>

      {podcast.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400">{podcast.description}</p>
      )}

      <PodcastPlayer slug={slug} episodes={episodes} />

      <p className="text-xs text-gray-500 flex items-center gap-1">
        Audio streams from the original publisher — we never rehost it. Source:{' '}
        <a
          href={podcast.source_url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="underline inline-flex items-center gap-1"
        >
          original show page <ExternalLink size={12} />
        </a>
      </p>

      {morePodcasts.length > 0 && (
        <section className="space-y-2 border-t border-gray-200 dark:border-gray-800 pt-5">
          <h2 className="text-lg font-semibold">More podcasts</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {morePodcasts.map((p: any) => (
              <li key={p.id}>
                <Link
                  href={`/podcasts/${p.slug}`}
                  className="border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-900"
                >
                  {p.artwork_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.artwork_url}
                      alt={`${p.title} podcast artwork`}
                      width={36}
                      height={36}
                      className="w-9 h-9 rounded-lg object-cover flex-shrink-0"
                    />
                  ) : null}
                  <span className="min-w-0">
                    <span className="text-sm font-medium block truncate">{p.title}</span>
                    {p.publisher && (
                      <span className="text-xs text-gray-500 block truncate">{p.publisher}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
