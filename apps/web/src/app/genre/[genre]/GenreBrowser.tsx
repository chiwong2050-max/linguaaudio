'use client';

import StationBrowser from '@/components/StationBrowser';
import type { StationListResult } from '@/lib/catalog';

export default function GenreBrowser({ genre, initial }: { genre: string; initial?: StationListResult }) {
  const title = genre.charAt(0).toUpperCase() + genre.slice(1);
  return (
    <StationBrowser
      title={`${title} radio stations`}
      intro={`Live ${genre} radio from around the world.`}
      crumbs={[{ href: '/', label: 'Home' }, { href: '/radio', label: 'Radio' }, { label: title }]}
      fixed={{ genre }}
      filters={['language']}
      filterOptions={{
        languages: initial?.facets.languages,
      }}
      initialData={initial}
    />
  );
}
