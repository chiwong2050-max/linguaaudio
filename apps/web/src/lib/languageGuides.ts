/**
 * Editorial extras for a few language hubs. The generic language page stays
 * unchanged for every other language: a guide only adds a short intro, FAQs
 * and related links, and every number, country and tag it prints comes from
 * the database at request time.
 */

export type LanguageGuideStation = {
  slug: string;
  name: string;
  country: string | null;
  tags: string | null;
};

export type LanguageGuideData = {
  language: string;
  working: number;
  countries: string[];
  genres: string[];
  station: LanguageGuideStation | null;
};

export type LanguageGuideFaq = { question: string; answer: string };
export type LanguageGuideLink = { href: string; label: string };

export type LanguageGuide = {
  /** Page title without the " — Lingua Audio" suffix the root layout adds. */
  title: string;
  /** Visible H1 for the page. */
  heading: string;
  /** Station highlighted by the guide, if it is still in the catalogue. */
  stationSlug?: string;
  description: (working: number) => string;
  intro: (data: LanguageGuideData) => string;
  faqs: (data: LanguageGuideData) => LanguageGuideFaq[];
  related: (data: LanguageGuideData) => LanguageGuideLink[];
};

function joinWords(items: string[]): string {
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function tagList(tags: string | null | undefined, limit = 2): string[] {
  return (tags || '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, limit);
}

export function languageHubPath(name: string): string {
  return `/language/${encodeURIComponent(name.toLowerCase().replace(/\s+/g, '-'))}`;
}

const HUNGARIAN: LanguageGuide = {
  title: 'Magyar rádió: Hungarian radio stations live',
  heading: 'Magyar rádió – Hungarian radio stations',
  stationSlug: 'oxygen-magyar-zene-2a92a6',
  description: (working) =>
    `Hungarian radio live: ${working} working stations in Hungarian, including Oxygen Magyar Zene. Free streaming from Hungary and beyond, no sign-up.`.slice(
      0,
      155
    ),
  intro: ({ working, countries, genres, station }) => {
    const countryPart = countries.length
      ? ` The best-represented countries are ${joinWords(countries.slice(0, 3))}.`
      : '';
    const genrePart = genres.length
      ? ` Stations are tagged with genres such as ${joinWords(genres.slice(0, 4))}.`
      : '';
    const stationTags = station ? tagList(station.tags) : [];
    const stationGenre = stationTags.length ? `tagged ${joinWords(stationTags)}` : 'broadcasting';
    const stationPlace = station?.country ? ` from ${station.country}` : '';
    const stationPart = station
      ? ` ${station.name} is one of them, ${stationGenre}${stationPlace}.`
      : '';
    return `Lingua Audio lists ${working} working radio stations that broadcast in Hungarian.${countryPart}${genrePart}${stationPart} Pick a card below to start a stream, or use the genre filter and A–Z or newest sorting to narrow the list. Every station plays free in your browser.`;
  },
  faqs: ({ working, countries, station }) => {
    const faqs: LanguageGuideFaq[] = [
      {
        question: 'How many Hungarian radio stations are on Lingua Audio?',
        answer: `${working} working stations currently broadcast in Hungarian. The list on this page updates as stations are added or removed.`,
      },
    ];

    if (station) {
      const tags = tagList(station.tags, 3);
      const tagPart = tags.length ? ` It is tagged ${joinWords(tags)}.` : '';
      const placePart = station.country ? ` It is based in ${station.country}.` : '';
      faqs.push({
        question: `Where is ${station.name} from?`,
        answer: `${station.name} broadcasts in Hungarian.${placePart}${tagPart} Open its station page to play the stream and see similar stations.`,
      });
    }

    if (countries.length) {
      faqs.push({
        question: 'Which countries have Hungarian-language radio stations?',
        answer: `The best-represented countries are ${joinWords(countries.slice(0, 5))}.`,
      });
    }

    faqs.push({
      question: 'Do I need an account to listen?',
      answer: 'No. Every station on this page streams free in your browser, with no sign-up.',
    });

    return faqs;
  },
  related: ({ station, genres }) => {
    const links: LanguageGuideLink[] = [
      { href: '/language', label: 'Radio by language' },
      { href: '/radio/hu', label: 'Radio stations in Hungary' },
    ];
    if (station) links.push({ href: `/station/${station.slug}`, label: `${station.name} live` });
    if (genres[0]) {
      links.push({ href: `/genre/${encodeURIComponent(genres[0])}`, label: `${genres[0]} radio` });
    }
    return links;
  },
};

const GUIDES: Record<string, LanguageGuide> = {
  Hungarian: HUNGARIAN,
};

export function getLanguageGuide(name: string): LanguageGuide | undefined {
  return GUIDES[name];
}

export const LANGUAGE_GUIDE_LINKS: LanguageGuideLink[] = Object.keys(GUIDES).map((name) => ({
  href: languageHubPath(name),
  label: `${name} radio guide`,
}));
