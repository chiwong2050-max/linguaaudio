import sql from '@/app/api/utils/sql';
import type { Metadata } from 'next';
import StationClient from './StationClient';
import { getStationDetail } from '@/lib/catalog';
import { SITE_NAME, SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor } from '@/lib/site';

export const revalidate = 300;

async function getStation(slug: string) {
  const rows =
    await sql`SELECT name, slug, country, countrycode, favicon, is_broken FROM stations WHERE slug = ${slug} LIMIT 1`;
  return rows[0] || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = await getStation(slug);
  if (!s) return { title: 'Station not found' };
  const title = `${s.name} live`.slice(0, 60);
  const description =
    `Listen to ${s.name} live${s.country ? ` from ${s.country}` : ''}. Free streaming on ${SITE_NAME}.`.slice(
      0,
      155
    );
  return {
    title,
    description,
    alternates: { canonical: urlFor(`/station/${s.slug}`) },
    // Broken stations are noindex and excluded from the sitemap
    robots: s.is_broken ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url: urlFor(`/station/${s.slug}`),
      type: 'website',
      images: [{ url: SITE_IMAGE_URL, alt: SITE_IMAGE_ALT }],
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: [{ url: SITE_IMAGE_URL, alt: SITE_IMAGE_ALT }],
    },
  };
}

export default async function StationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getStationDetail(slug);
  if (!detail) return <div className="max-w-3xl mx-auto px-4 py-6">Station not found.</div>;
  return (
    <StationClient
      slug={slug}
      initialData={detail}
      pageUrl={urlFor(`/station/${detail.station.slug}`)}
    />
  );
}
