import type { ReactNode } from 'react';
import { pageMetadata } from '@/lib/site';

// gallary/page.tsx 是 client component，不能 export metadata，放在 layout 里
export const metadata = pageMetadata({
  title: '相册',
  description: '生活瞬间，记录生活里的照片。',
  path: '/gallary',
});

export default function GallaryLayout({ children }: { children: ReactNode }) {
  return children;
}
