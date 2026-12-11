import sql from '@/app/api/utils/sql';

export async function GET(request: Request, { searchParams }: { searchParams: URLSearchParams }) {
  const q = searchParams.get('q') || '';
  const country = searchParams.get('country') || '';
  const genre = searchParams.get('genre') || '';
  const language = searchParams.get('language') || '';
  const sort = searchParams.get('sort') || 'popular';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const perPage = 24;

  const where: string[] = ['is_broken = false'];
  const values: any[] = [];
  const add = (clause: string, val: any) => {
    values.push(val);
    where.push(clause.replace('?', `$${values.length}`));
  };

  if (q) add('LOWER(name) LIKE LOWER(?)', `%${q}%`);
  if (country) add('countrycode = ?', country);
  if (genre) add('LOWER(tags) LIKE LOWER(?)', `%${genre}%`);
  if (language) add('LOWER(language) LIKE LOWER(?)', `%${language}%`);

  const orderBy =
    sort === 'az'
      ? 'LOWER(name) ASC'
      : sort === 'newest'
        ? 'created_at DESC'
        : 'votes DESC, clickcount DESC';

  const whereSql = where.join(' AND ');
  const countRows = await sql(`SELECT COUNT(*)::int AS c FROM stations WHERE ${whereSql}`, values);
  const total = countRows[0]?.c || 0;

  const rows = await sql(
    `SELECT id, slug, name, favicon, country, countrycode, state, tags, bitrate, codec, votes, clickcount, is_featured
     FROM stations WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`,
    values
  );

  // Facets: top genres and languages within the current filter (ignoring the
  // genre/language filter itself so the dropdowns stay useful).
  const facetWhere: string[] = ['is_broken = false'];
  const facetValues: any[] = [];
  const addFacet = (clause: string, val: any) => {
    facetValues.push(val);
    facetWhere.push(clause.replace('?', `$${facetValues.length}`));
  };
  if (q) addFacet('LOWER(name) LIKE LOWER(?)', `%${q}%`);
  if (country) addFacet('countrycode = ?', country);

  const facetWhereSql = facetWhere.join(' AND ');
  const genreFacets = await sql(
    `SELECT tag, COUNT(*)::int AS c FROM (
       SELECT LOWER(TRIM(unnest(string_to_array(tags, ',')))) AS tag
       FROM stations WHERE ${facetWhereSql}
     ) t WHERE tag <> '' GROUP BY tag ORDER BY c DESC LIMIT 30`,
    facetValues
  );
  const languageFacets = await sql(
    `SELECT TRIM(split_part(language, ',', 1)) AS name, COUNT(*)::int AS c
     FROM stations WHERE ${facetWhereSql} AND COALESCE(language,'') <> ''
     GROUP BY TRIM(split_part(language, ',', 1)) ORDER BY c DESC LIMIT 30`,
    facetValues
  );

  return Response.json({
    stations: rows,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    facets: {
      genres: genreFacets.map((g: any) => ({ value: g.tag, label: g.tag, count: g.c })),
      languages: languageFacets.map((l: any) => ({ value: l.name, label: l.name, count: l.c })),
    },
  });
}
