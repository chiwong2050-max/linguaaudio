'use client';

import StationBrowser from '@/components/StationBrowser';
import type { StationListResult } from '@/lib/catalog';

export default function CountryBrowser({ code, name, initial }: { code: string; name: string; initial?: StationListResult }) {
  // Facets (genre/language options with counts) scoped to this country
  const facets = initial?.facets ?? { genres: [], languages: [] };

  return (
    <StationBrowser
      title={`Radio stations in ${name}`}
      intro={`Live radio from ${name}. Filter by genre or language, or just press play.`}
      crumbs={[{ href: '/', label: 'Home' }, { href: '/radio', label: 'Radio' }, { label: name }]}
      fixed={{ country: code }}
      filters={['genre', 'language']}
      filterOptions={{
        genres: facets.genres,
        languages: facets.languages,
      }}
      initialData={initial}
    />
  );
}
