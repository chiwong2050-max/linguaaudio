import type { Metadata } from 'next';

/** Legacy redirect to /library — keep it out of search. */
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function FavouritesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
