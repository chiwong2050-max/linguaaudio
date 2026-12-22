/**
 * Copy for station pages and their metadata.
 *
 * Everything here comes from fields already stored on the station row (name,
 * tags, language, state and country), so the meta description and the visible
 * intro sentence state the same real facts and never invent details.
 */

export type StationSeoFields = {
  name?: string | null;
  country?: string | null;
  state?: string | null;
  language?: string | null;
  tags?: string | null;
  description?: string | null;
};

/** Search snippets are cut around 155-160 characters. */
const MAX_DESCRIPTION = 155;

/**
 * Spellings people search for that differ from the stored name by one letter.
 * Only applied when the alias is not already part of the name.
 */
const NAME_ALIASES: Array<[RegExp, string]> = [
  [/\bKol Chai\b/i, 'Kol Hai'],
  [/\bKol Hai\b/i, 'Kol Chai'],
];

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

function alternateName(name: string): string {
  for (const [pattern, alias] of NAME_ALIASES) {
    if (pattern.test(name) && !name.toLowerCase().includes(alias.toLowerCase())) return alias;
  }
  return '';
}

function stationName(fields: StationSeoFields, withAlias: boolean): string {
  const name = clean(fields.name) || 'this station';
  const alias = withAlias ? alternateName(name) : '';
  return alias ? `${name} (also ${alias})` : name;
}

/** City (state) and country, without repeating the same value twice. */
function placeFor(fields: StationSeoFields): string {
  const state = clean(fields.state);
  const country = clean(fields.country);
  if (state && country && state.toLowerCase() !== country.toLowerCase()) {
    return `${state}, ${country}`;
  }
  return state || country;
}

function genreFor(fields: StationSeoFields): string {
  const genres = listValues(fields.tags, 2);
  return genres.length ? `${joinWords(genres)} radio` : 'radio';
}

/** Short visible intro sentence for the station page. */
export function stationIntro(fields: StationSeoFields): string {
  const name = stationName(fields, false);
  const languages = listValues(fields.language, 2);
  const place = placeFor(fields);

  const languagePart = languages.length ? ` in ${joinWords(languages)}` : '';
  const placePart = place ? ` from ${place}` : '';
  return `${name} is a ${genreFor(fields)} station${languagePart}${placePart}. Listen free on Lingua Audio.`;
}

/** Meta description: real genre, language and location, then the free-stream promise. */
export function stationMetaDescription(fields: StationSeoFields): string {
  const name = stationName(fields, true);
  const languages = listValues(fields.language, 2);
  const place = placeFor(fields);

  const genre = genreFor(fields);
  const genrePart = genre === 'radio' ? '' : `, ${genre}`;
  const languagePart = languages.length ? ` in ${joinWords(languages)}` : '';
  const placePart = place ? ` from ${place}` : '';
  const core = `Listen live to ${name}${genrePart}${languagePart}${placePart}.`;

  const taglines = [
    ' Free online stream, no sign-up, on Lingua Audio.',
    ' Free stream on Lingua Audio.',
  ];
  for (const tagline of taglines) {
    if ((core + tagline).length <= MAX_DESCRIPTION) return core + tagline;
  }

  const stored = clean(fields.description);
  if (stored && stored.length <= MAX_DESCRIPTION) return stored;
  return `${core.slice(0, MAX_DESCRIPTION - 1).trimEnd()}…`;
}
