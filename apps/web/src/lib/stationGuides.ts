/**
 * Editorial extras for a few station pages. Every other station page stays
 * unchanged: a guide only replaces the one-line intro with a longer one and
 * adds FAQs and related links. Everything it states comes from the station row
 * (name, tags, language, state and country) or from the page itself (the
 * player, the report form and the free, no-sign-up stream).
 */

export type StationGuideStation = {
  name?: string | null;
  country?: string | null;
  state?: string | null;
  language?: string | null;
  tags?: string | null;
};

export type StationGuideFaq = { question: string; answer: string };
export type StationGuideLink = { href: string; label: string };

export type StationGuide = {
  /** Page title without the " — Lingua Audio" suffix the root layout adds. */
  title: string;
  /** Visible H2 above the FAQs. */
  heading: string;
  /** Meta description, kept within the snippet limit. */
  description: string;
  intro: (station: StationGuideStation) => string;
  faqs: (station: StationGuideStation) => StationGuideFaq[];
  related: StationGuideLink[];
};

function clean(value?: string | null): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

function listValues(value: string | null | undefined, limit: number): string[] {
  return clean(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, limit);
}

function joinWords(items: string[]): string {
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Display form of a tag: "ciudad de mexico" → "Ciudad de Mexico". */
function displayTag(tag: string): string {
  const small = new Set(['de', 'del', 'el', 'la', 'las', 'los', 'y']);
  return tag
    .split(/\s+/)
    .map((word, i) =>
      i > 0 && small.has(word.toLowerCase()) ? word.toLowerCase() : capitalise(word)
    )
    .join(' ');
}

/** City (state) and country, without repeating the same value twice. */
function placeFor(station: StationGuideStation): string {
  const state = clean(station.state);
  const country = clean(station.country);
  if (state && country && state.toLowerCase() !== country.toLowerCase()) {
    return `${state}, ${country}`;
  }
  return state || country;
}

const XEB_SLUG = 'xeb-la-b-grande-de-mexico-1220-am-94-5-hd2-con-la-mu-sica-de-me-xico-i-68aba2';

const LA_B_GRANDE: StationGuide = {
  title: 'La B Grande de México (XEB 1220 AM) live',
  heading: 'La B Grande de México: FAQ',
  description:
    'Listen live to La B Grande de México (XEB) on 1220 AM and 94.5 HD2 from Ciudad de México. Spanish baladas and bolero radio, free on Lingua Audio, no sign-up.',
  intro: (station) => {
    const languages = listValues(station.language, 2).map(capitalise);
    const tags = listValues(station.tags, 4).map(displayTag);
    const place = placeFor(station);
    const languagePart = languages.length ? ` in ${joinWords(languages)}` : '';
    const placePart = place ? ` from ${place}` : '';
    const tagPart = tags.length ? ` Its tags on Lingua Audio include ${joinWords(tags)}.` : '';
    return `La B Grande de México is XEB, a radio station${languagePart}${placePart}, operated by IMER. It broadcasts on 1220 AM and 94.5 HD2.${tagPart} If you like baladas and bolero, press play on this page. The stream is free in your browser, with no sign-up. If it does not start, use the report form below and our team will check it.`;
  },
  faqs: (station) => {
    const place = placeFor(station);
    const tags = listValues(station.tags, 6).map(displayTag);
    const music = tags.slice(0, 2);
    const rest = tags.slice(2);
    return [
      {
        question: 'What frequency is La B Grande de México on?',
        answer: `It broadcasts on 1220 AM and 94.5 HD2${place ? ` from ${place}` : ''}.`,
      },
      {
        question: 'Where is La B Grande de México based?',
        answer: place ? `It is based in ${place}.` : 'It is based in Mexico.',
      },
      {
        question: 'What kind of music does La B Grande de México play?',
        answer: music.length
          ? `It is tagged ${joinWords(music)} on Lingua Audio${rest.length ? `, along with ${joinWords(rest)}` : ''}.`
          : 'It is a music and entertainment station for Mexico.',
      },
      {
        question: 'Is La B Grande de México free to listen to?',
        answer:
          'Yes. The stream plays free in your browser on Lingua Audio, with no account needed.',
      },
    ];
  },
  related: [
    { href: '/radio/mx', label: 'Radio stations in Mexico' },
    { href: '/language/spanish', label: 'Spanish-language radio' },
    { href: '/genre/baladas', label: 'Baladas radio' },
    { href: '/genre/bolero', label: 'Bolero radio' },
  ],
};

const GUIDES: Record<string, StationGuide> = {
  [XEB_SLUG]: LA_B_GRANDE,
};

export function getStationGuide(slug: string): StationGuide | undefined {
  return GUIDES[slug];
}

export type CountrySpotlight = { stationSlug: string; label: string; blurb: string };

const COUNTRY_SPOTLIGHTS: Record<string, CountrySpotlight> = {
  MX: {
    stationSlug: XEB_SLUG,
    label: 'La B Grande de México (XEB 1220 AM / 94.5 HD2)',
    blurb: 'From IMER in Ciudad de México, tagged baladas and bolero.',
  },
};

export function getCountrySpotlight(code: string): CountrySpotlight | undefined {
  return COUNTRY_SPOTLIGHTS[clean(code).toUpperCase()];
}
