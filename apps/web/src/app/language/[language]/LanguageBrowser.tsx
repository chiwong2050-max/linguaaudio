'use client';

import StationBrowser from '@/components/StationBrowser';

export default function LanguageBrowser({ language }: { language: string }) {
  const title = language.charAt(0).toUpperCase() + language.slice(1);
  return (
    <StationBrowser
      title={`${title} radio stations`}
      intro={`Live radio in ${language} from around the world.`}
      crumbs={[{ href: '/', label: 'Home' }, { href: '/radio', label: 'Radio' }, { label: title }]}
      fixed={{ language }}
      filters={['genre']}
    />
  );
}
