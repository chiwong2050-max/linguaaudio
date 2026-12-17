import type { Metadata } from 'next';
import { urlFor } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Kindness corner - Lingua Audio' },
  description:
    'A small corner of Lingua Audio for kindness: share an idea and see how listening together can help others.',
  alternates: { canonical: urlFor('/kindness') },
};

export default function KindnessLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
