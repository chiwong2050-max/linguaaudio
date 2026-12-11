import type { Metadata } from 'next';

/** Shared playlists can be unpublished at any time — keep them out of search. */
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function SharedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
