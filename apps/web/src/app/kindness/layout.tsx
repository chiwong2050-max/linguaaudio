import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/kindness',
  title: { absolute: 'Kindness corner - Lingua Audio' },
  description:
    'A small corner of Lingua Audio for kindness: share an idea and see how listening together can help others.',
});

export default function KindnessLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
