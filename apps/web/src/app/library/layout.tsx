import type { Metadata } from 'next';

/** The personal library is per-device private content — keep it out of search. */
export const metadata: Metadata = {
  title: 'My library',
  robots: { index: false, follow: true },
};

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
