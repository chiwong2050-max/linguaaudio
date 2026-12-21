import type { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import { SITE_NAME, pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/terms',
  title: 'Terms of Use',
  description: `Simple terms for using ${SITE_NAME}: free to use, no warranty, content from third-party sources.`,
});

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Terms of Use' }]} />
      <h1 className="text-2xl font-bold">Terms of Use</h1>
      <p>Last updated: December 2026</p>
      <p>
        {SITE_NAME} is a free service for finding and playing publicly available radio streams,
        public-domain audiobooks and open podcast feeds. By using the site you agree to these simple
        terms:
      </p>
      <ul className="list-disc pl-5 space-y-2">
        <li>The service is provided “as is”, with no warranty of any kind.</li>
        <li>
          We link to third-party streams and feeds; we do not host, control or endorse their
          content.
        </li>
        <li>Please use the service respectfully and lawfully, and don't overload or abuse it.</li>
        <li>Content availability depends on the original sources and may change without notice.</li>
        <li>These terms may be updated; the current version is always on this page.</li>
      </ul>
    </div>
  );
}
