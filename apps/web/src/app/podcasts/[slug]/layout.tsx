import type { Metadata } from 'next';
import sql from '@/app/api/utils/sql';
import { SITE_NAME, SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor, alternatesFor } from '@/lib/site';

async function getPodcast(slug: string) {
  const rows =
    await sql`SELECT title, slug, publisher, category, description, artwork_url FROM podcasts WHERE slug = ${slug} LIMIT 1`;
  return rows[0] || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const canonical = urlFor(`/podcasts/${slug}`);
  const languages = alternatesFor(`/podcasts/${slug}`);

  // The slug is enough for the canonical, so a lookup failure must not drop it.
  let p = null;
  try {
    p = await getPodcast(slug);
  } catch {
    p = null;
  }

  if (!p) {
    return {
      title: { absolute: `Podcast - ${SITE_NAME}` },
      alternates: { canonical, languages },
    };
  }

  const title = `${p.title} - podcast | ${SITE_NAME}`;
  const description = (
    p.description ||
    `Listen to episodes of ${p.title}${p.publisher ? ` by ${p.publisher}` : ''} on ${SITE_NAME}. Free, with full source credit.`
  ).slice(0, 155);
  const image = p.artwork_url || SITE_IMAGE_URL;
  const imageAlt = p.artwork_url ? `${p.title} podcast artwork` : SITE_IMAGE_ALT;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical, languages },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: { card: 'summary', title, description, images: [{ url: image, alt: imageAlt }] },
  };
}

export default function PodcastSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
