'use client';

import StationBrowser from '@/components/StationBrowser';
import type { StationListResult } from '@/lib/catalog';

export default function LanguageBrowser({ language, initial }: { language: string; initial?: StationListResult }) {
  const title = language.charAt(0).toUpperCase() + language.slice(1);
  return (
    <StationBrowser
      title={`${title} radio stations`}
      intro={`Live radio in ${language} from around the world.`}
      crumbs={[{ href: '/', label: 'Home' }, { href: '/radio', label: 'Radio' }, { label: title }]}
      fixed={{ language }}
      filters={['genre']}
      filterOptions={{
        genres: initial?.facets.genres,
      }}
      initialData={initial}
    />
  );
}
