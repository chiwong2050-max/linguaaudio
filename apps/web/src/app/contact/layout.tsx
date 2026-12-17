import type { Metadata } from 'next';
import { urlFor } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Contact - Lingua Audio' },
  description:
    'Get in touch with Lingua Audio: send feedback, report a problem, suggest an idea or make a removal request. We read every message.',
  alternates: { canonical: urlFor('/contact') },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
