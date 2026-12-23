import sql from '@/app/api/utils/sql';
import type { Metadata } from 'next';
import Link from 'next/link';
import StationClient from './StationClient';
import { getStationDetail } from '@/lib/catalog';
import { stationMetaDescription } from '@/lib/stationSeo';
import { getStationGuide, type StationGuide, type StationGuideStation } from '@/lib/stationGuides';
import { SITE_IMAGE_URL, SITE_IMAGE_ALT, urlFor } from '@/lib/site';

export const revalidate = 300;

/**
 * The root layout appends " — Lingua Audio" (15 characters) to page titles.
 * Keep the page-specific part within 50 characters so the final <title> stays
 * under ~65 characters and is not truncated in search results.
 */
const TITLE_MAX = 50;

function stationTitle(name: string): string {
  const withLive = `${name} live`;
  if (withLive.length <= TITLE_MAX) return withLive;
  if (name.length <= TITLE_MAX) return name;
  const cut = name.slice(0, TITLE_MAX - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

async function getStation(slug: string) {
  const rows =
    await sql`SELECT name, slug, country, countrycode, state, language, tags, favicon, is_broken FROM stations WHERE slug = ${slug} LIMIT 1`;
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
  const guide = getStationGuide(slug);
  const title = guide ? guide.title : stationTitle(s.name);
  const description = guide ? guide.description : stationMetaDescription(s);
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

/** FAQs and related hub links for stations that have an editorial guide. */
function StationGuideQuestions({
  guide,
  station,
}: {
  guide: StationGuide;
  station: StationGuideStation;
}) {
  const faqs = guide.faqs(station);
  return (
    <section className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-4">
      <h2 className="text-lg font-semibold">{guide.heading}</h2>
      <dl className="space-y-3">
        {faqs.map((faq) => (
          <div key={faq.question}>
            <dt className="font-medium">{faq.question}</dt>
            <dd className="text-sm text-gray-600 dark:text-gray-400">{faq.answer}</dd>
          </div>
        ))}
      </dl>
      <nav aria-label="Related pages" className="flex flex-wrap gap-2 text-sm">
        {guide.related.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}

export default async function StationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getStationDetail(slug);
  if (!detail) return <div className="max-w-3xl mx-auto px-4 py-6">Station not found.</div>;
  const guide = getStationGuide(slug);
  const station = detail.station as StationGuideStation;
  const faqs = guide ? guide.faqs(station) : [];
  const faqJsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }
      : null;
  return (
    <>
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <StationClient
        slug={slug}
        initialData={detail}
        pageUrl={urlFor(`/station/${detail.station.slug}`)}
        intro={guide ? guide.intro(station) : undefined}
      >
        {guide && <StationGuideQuestions guide={guide} station={station} />}
      </StationClient>
    </>
  );
}
