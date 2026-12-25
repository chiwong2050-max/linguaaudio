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
  /** Anchor text for the link from the language index; defaults to "<Language> radio guide". */
  linkLabel?: string;
  description: (working: number) => string;
  intro: (data: LanguageGuideData) => string;
  /** Short plain-English mini-guide about the language (120-250 words), rendered as a dedicated section. */
  miniGuide: (data: LanguageGuideData) => string;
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
  miniGuide: ({ working, countries, station }) => {
    const countryPart = countries.length
      ? `The best-represented countries are ${joinWords(countries.slice(0, 3))}.`
      : '';
    const genrePart = station?.tags
      ? ` Stations are tagged ${joinWords(tagList(station.tags, 3))}.`
      : '';
    return `Discover Hungarian radio through this free one-stop hub: ${working} working Hungarian-language radio stations stream live in your browser with no sign-up. ${genrePart}${countryPart} Listen to Oxygen Magyar Zene or explore other stations by genre or country. Every station plays free, with no account needed. <a href="/language/hu" className="underline text-indigo-600 dark:hover:text-indigo-400">Hungarian radio stations</a> page.`;
  },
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

const SPANISH: LanguageGuide = {
  title: 'Learn Spanish fast: lessons, podcasts & radio',
  heading: 'Learn Spanish fast – free lessons, podcasts and radio',
  linkLabel: 'Learn Spanish fast',
  description: (working) =>
    `Learn Spanish fast with ${working} live Spanish radio stations, beginner video lessons and Spanish-learning podcasts. Free on Lingua Audio, no sign-up.`.slice(
      0,
      155
    ),
  miniGuide: ({ working, countries, genres }) => {
    const countryPart = countries.length
      ? `Stations come from places such as ${joinWords(countries.slice(0, 3))}.`
      : '';
    const genrePart = genres.length
      ? `Stations are tagged with genres such as ${joinWords(genres.slice(0, 4))}.`
      : '';
    return `Learn Spanish faster with this free one-stop hub: ${working} working Spanish-language radio stations stream live in your browser with no sign-up. Beginner pronunciation and phrase videos help you pick up sounds and phrases quickly, while Spanish-learning podcasts such as Accelerated Spanish provide structured listening practice. Filter by ${genrePart}${countryPart} and sort A–Z or by newest to find the right station for immersion. Every resource on this page is free, with no account needed. <a href="/videos/spanish-pronunciation" className="underline text-indigo-600 dark:hover:text-indigo-400">Spanish pronunciation videos</a> and <a href="/videos/spanish-phrases" className="underline text-indigo-600 dark:hover:text-indigo-400">Spanish beginner phrases</a> are available to watch inline, or <a href="/podcasts?q=spanish" className="underline text-indigo-600 dark:hover:text-indigo-400">Spanish-learning podcasts</a> can be filtered by topic.`;
  },
  intro: ({ working, countries, genres }) => {
    const countryPart = countries.length
      ? ` Stations come from places such as ${joinWords(countries.slice(0, 3))}.`
      : '';
    const genrePart = genres.length
      ? ` Stations are tagged with genres such as ${joinWords(genres.slice(0, 4))}.`
      : '';
    return `Looking for an accelerated Spanish course? This page brings the free pieces together: ${working} working Spanish-language radio stations, beginner pronunciation and phrase videos, and Spanish-learning podcasts such as Accelerated Spanish. Watch a short lesson to pick up a sound or a phrase, then leave a Spanish station playing in the background for immersion.${countryPart}${genrePart} Filter by genre or sort A–Z and newest to narrow the list. Everything streams free in your browser, with no sign-up.`;
  },
  faqs: ({ working, countries, genres }) => {
    const faqs: LanguageGuideFaq[] = [
      {
        question: 'Is there a free accelerated Spanish course on Lingua Audio?',
        answer:
          'Lingua Audio is a free Spanish learning hub rather than a paid course: you can watch beginner pronunciation and phrase videos, listen to Spanish-learning podcasts such as Accelerated Spanish, and practise with live Spanish radio. No account is needed.',
      },
      {
        question: 'How many Spanish radio stations are on Lingua Audio?',
        answer: `${working} working stations broadcast in Spanish.${
          countries.length
            ? ` They come from places such as ${joinWords(countries.slice(0, 5))}.`
            : ''
        } The list on this page updates as stations are added or removed.`,
      },
      {
        question: 'What can I listen to for Spanish immersion?',
        answer: genres.length
          ? `Stations are tagged with genres such as ${joinWords(genres.slice(0, 4))}. Use the genre filter and the A–Z or newest sorting to pick one, then leave it playing between lessons.`
          : 'Use the genre filter and the A–Z or newest sorting to pick a station, then leave it playing between lessons.',
      },
      {
        question: 'Do I need an account to listen to Spanish radio or podcasts?',
        answer:
          'No. Spanish radio stations, the beginner videos and podcast episodes all play free in your browser without signing up. Radio and podcast audio stream from the original publishers.',
      },
    ];
    return faqs;
  },
  related: ({ genres }) => {
    const links: LanguageGuideLink[] = [
      { href: '/videos/spanish-pronunciation', label: 'Spanish pronunciation videos' },
      { href: '/videos/spanish-phrases', label: 'Spanish beginner phrases' },
      { href: '/podcasts?q=spanish', label: 'Spanish-learning podcasts' },
      { href: '/language', label: 'Radio by language' },
      { href: '/radio/es', label: 'Radio stations in Spain' },
    ];
    if (genres[0]) {
      links.push({ href: `/genre/${encodeURIComponent(genres[0])}`, label: `${genres[0]} radio` });
    }
    return links;
  },
};

const GUIDES: Record<string, LanguageGuide> = {
  Hungarian: HUNGARIAN,
  Spanish: SPANISH,
};

export function getLanguageGuide(name: string): LanguageGuide | undefined {
  return GUIDES[name];
}

export const LANGUAGE_GUIDE_LINKS: LanguageGuideLink[] = Object.keys(GUIDES).map((name) => ({
  href: languageHubPath(name),
  label: GUIDES[name].linkLabel || `${name} radio guide`,
}));
