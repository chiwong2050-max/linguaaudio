'use client';

/**
 * Returns a stable anonymous device id, creating one if needed.
 * Used so favourites/recents/playlists work without sign-in.
 */
export function getDeviceId(): string {
  if (typeof window === 'undefined') return 'anonymous';
  try {
    let id = localStorage.getItem('la-device-id');
    if (!id) {
      id = 'dev-' + (crypto.randomUUID ? crypto.randomUUID() : String(performance.now()));
      localStorage.setItem('la-device-id', id);
    }
    return id;
  } catch {
    return 'anonymous';
  }
}

/** fetch wrapper that includes the x-device-id header for anonymous identity. */
export async function deviceFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  headers.set('x-device-id', getDeviceId());
  return fetch(url, { ...options, headers });
}
