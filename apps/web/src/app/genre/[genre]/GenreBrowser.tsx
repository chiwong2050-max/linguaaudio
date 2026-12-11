'use client';

import StationBrowser from '@/components/StationBrowser';

export default function GenreBrowser({ genre }: { genre: string }) {
  const title = genre.charAt(0).toUpperCase() + genre.slice(1);
  return (
    <StationBrowser
      title={`${title} radio stations`}
      intro={`Live ${genre} radio from around the world.`}
      crumbs={[{ href: '/', label: 'Home' }, { href: '/radio', label: 'Radio' }, { label: title }]}
      fixed={{ genre }}
      filters={['language']}
    />
  );
}
