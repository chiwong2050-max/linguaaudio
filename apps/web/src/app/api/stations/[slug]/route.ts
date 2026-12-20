import { queryStationDetail } from '@/lib/catalog';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await queryStationDetail(slug);
  if (!detail) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json(detail);
}
