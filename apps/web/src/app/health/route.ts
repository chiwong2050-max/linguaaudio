export async function GET() {
  return Response.json(
    { ok: true, version: '1.0.0' },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
