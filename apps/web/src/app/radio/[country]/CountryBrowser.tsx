'use client';

import { useQuery } from '@tanstack/react-query';
import StationBrowser from '@/components/StationBrowser';

export default function CountryBrowser({ code, name }: { code: string; name: string }) {
  // Facets (genre/language options with counts) scoped to this country
  const facets = useQuery({
    queryKey: ['country-facets', code],
    queryFn: async () => {
      const res = await fetch(`/api/stations?country=${code}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  return (
    <StationBrowser
      title={`Radio stations in ${name}`}
      intro={`Live radio from ${name}. Filter by genre or language, or just press play.`}
      crumbs={[{ href: '/', label: 'Home' }, { href: '/radio', label: 'Radio' }, { label: name }]}
      fixed={{ country: code }}
      filters={['genre', 'language']}
      filterOptions={{
        genres: facets.data?.facets?.genres,
        languages: facets.data?.facets?.languages,
      }}
    />
  );
}
