import { queryPodcastsPage } from '@/lib/content';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = await queryPodcastsPage({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    page: Number(searchParams.get('page')) || 1,
  });
  return Response.json(data);
}
