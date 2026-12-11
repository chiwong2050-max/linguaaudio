import sql from '@/app/api/utils/sql';
import { requireAdmin, logAudit } from '../utils/admin';

/** Real stats for the admin dashboard. */
export async function GET() {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.res;

  const stats = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM stations) AS stations_total,
      (SELECT COUNT(*)::int FROM stations WHERE is_broken = false) AS stations_working,
      (SELECT COUNT(*)::int FROM stations WHERE is_broken = true) AS stations_broken,
      (SELECT COUNT(*)::int FROM stories) AS stories,
      (SELECT COUNT(*)::int FROM podcasts) AS podcasts,
      (SELECT COUNT(*)::int FROM favourites) AS favourites,
      (SELECT COUNT(*)::int FROM plays WHERE played_at > NOW() - INTERVAL '7 days') AS plays_7d,
      (SELECT COUNT(*)::int FROM reports WHERE status = 'open') AS reports_open,
      (SELECT COUNT(*)::int FROM feedback WHERE status = 'open') AS feedback_open,
      (SELECT COUNT(*)::int FROM kindness_suggestions) AS kindness_suggestions`;

  return Response.json({ stats: stats[0] });
}

/** Actions: recheck, hide, delete (station); hide/delete/dismiss (report); CSV export. */
export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.res;

  const body = await request.json();
  const action = String(body.action || '');

  switch (action) {
    case 'recheck-station': {
      // Reset the check timestamp so the next cron run probes it first
      await sql`UPDATE stations SET last_checked_at = NULL, fail_count = 0 WHERE id = ${Number(body.stationId)}`;
      await logAudit('recheck-station', String(body.stationId));
      return Response.json({ ok: true });
    }
    case 'hide-station': {
      await sql`UPDATE stations SET is_broken = true WHERE id = ${Number(body.stationId)}`;
      await logAudit('hide-station', String(body.stationId));
      return Response.json({ ok: true });
    }
    case 'delete-station': {
      await sql`DELETE FROM stations WHERE id = ${Number(body.stationId)}`;
      await logAudit('delete-station', String(body.stationId));
      return Response.json({ ok: true });
    }
    case 'resolve-report': {
      await sql`UPDATE reports SET status = 'resolved' WHERE id = ${Number(body.reportId)}`;
      await logAudit('resolve-report', String(body.reportId));
      return Response.json({ ok: true });
    }
    case 'dismiss-report': {
      await sql`UPDATE reports SET status = 'dismissed' WHERE id = ${Number(body.reportId)}`;
      await logAudit('dismiss-report', String(body.reportId));
      return Response.json({ ok: true });
    }
    case 'resolve-feedback': {
      await sql`UPDATE feedback SET status = 'resolved' WHERE id = ${Number(body.feedbackId)}`;
      await logAudit('resolve-feedback', String(body.feedbackId));
      return Response.json({ ok: true });
    }
    case 'feature-station': {
      await sql`UPDATE stations SET is_featured = ${Boolean(body.featured)} WHERE id = ${Number(body.stationId)}`;
      await logAudit('feature-station', `${body.stationId}=${Boolean(body.featured)}`);
      return Response.json({ ok: true });
    }
    case 'save-credits': {
      await sql`
        INSERT INTO site_settings (key, value, updated_at) VALUES ('credits_sources', ${String(body.value || '').slice(0, 5000)}, NOW())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
      await logAudit('save-credits');
      return Response.json({ ok: true });
    }
    case 'edit-station': {
      await sql`UPDATE stations SET name = ${String(body.name || '').slice(0, 300)} WHERE id = ${Number(body.stationId)}`;
      await logAudit('edit-station', String(body.stationId));
      return Response.json({ ok: true });
    }
    case 'edit-story': {
      await sql`UPDATE stories SET title = ${String(body.title || '').slice(0, 300)}, author = ${String(body.author || '').slice(0, 200)} WHERE id = ${Number(body.storyId)}`;
      await logAudit('edit-story', String(body.storyId));
      return Response.json({ ok: true });
    }
    case 'delete-story': {
      await sql`DELETE FROM stories WHERE id = ${Number(body.storyId)}`;
      await logAudit('delete-story', String(body.storyId));
      return Response.json({ ok: true });
    }
    case 'edit-podcast': {
      await sql`UPDATE podcasts SET title = ${String(body.title || '').slice(0, 300)}, category = ${String(body.category || '').slice(0, 80)} WHERE id = ${Number(body.podcastId)}`;
      await logAudit('edit-podcast', String(body.podcastId));
      return Response.json({ ok: true });
    }
    case 'delete-podcast': {
      await sql`DELETE FROM podcasts WHERE id = ${Number(body.podcastId)}`;
      await logAudit('delete-podcast', String(body.podcastId));
      return Response.json({ ok: true });
    }
    case 'unbreak-station': {
      await sql`UPDATE stations SET is_broken = false, fail_count = 0 WHERE id = ${Number(body.stationId)}`;
      await logAudit('unbreak-station', String(body.stationId));
      return Response.json({ ok: true });
    }
    default:
      return Response.json({ error: 'Unknown action' }, { status: 400 });
  }
}
