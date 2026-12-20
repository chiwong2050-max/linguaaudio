import { queryStationsPage } from '@/lib/catalog';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const country = searchParams.get('country') || '';
  const genre = searchParams.get('genre') || '';
  const language = searchParams.get('language') || '';
  const sort = searchParams.get('sort') || 'popular';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const result = await queryStationsPage({ q, country, genre, language, sort, page });
  return Response.json(result);
}
