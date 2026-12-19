import { queryStoriesPage } from '@/lib/content';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = await queryStoriesPage({
    q: searchParams.get('q') || '',
    language: searchParams.get('language') || '',
    sort: searchParams.get('sort') || 'az',
    page: Number(searchParams.get('page')) || 1,
  });
  return Response.json(data);
}
