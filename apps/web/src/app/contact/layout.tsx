import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/contact',
  title: { absolute: 'Contact - Lingua Audio' },
  description:
    'Get in touch with Lingua Audio: send feedback, report a problem, suggest an idea or make a removal request. We read every message.',
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
