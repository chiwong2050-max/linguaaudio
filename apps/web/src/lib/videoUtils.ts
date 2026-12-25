/**
 * Pure helpers shared by server and client video components.
 * Kept free of the curated JSON import so client bundles never include the
 * raw dataset (and its legacy watch_url values).
 */

type VideoRef = { id: string; title: string };

/** "36:31" (or "1:02:03" for hour-long lessons). */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

/** ISO 8601 duration for schema.org VideoObject, e.g. 2191 -> "PT36M31S". */
export function formatDurationIso(seconds: number): string | undefined {
  if (!Number.isFinite(seconds) || seconds <= 0) return undefined;
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `PT${h > 0 ? `${h}H` : ''}${m > 0 ? `${m}M` : ''}${sec > 0 ? `${sec}S` : ''}` || 'PT0S';
}

/** URL-safe slug derived from a video title. */
export function slugifyVideoTitle(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** On-site video page path segment: "<video-slug>-<id>". */
export function videoPageSlug(video: VideoRef): string {
  const base = slugifyVideoTitle(video.title) || 'video';
  return `${base}-${video.id}`;
}

/** On-site SEO page path for a curated video. */
export function videoPagePath(video: VideoRef): string {
  return `/videos/watch/${videoPageSlug(video)}`;
}

/** Click-to-play iframe source with inline playback and no related-video links. */
export function videoEmbedSrc(video: Pick<VideoRef, 'id'>): string {
  return `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
}

/** Canonical embed URL for structured data (no autoplay). */
export function videoEmbedUrl(video: Pick<VideoRef, 'id'>): string {
  return `https://www.youtube-nocookie.com/embed/${video.id}?playsinline=1&rel=0&modestbranding=1`;
}
