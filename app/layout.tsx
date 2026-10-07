import type { Metadata } from 'next';
import './globals.css';
import { siteUrl } from '../lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Praise Ajayi — The Assembly',
  description: 'Software engineer and creative technologist. Explore a living assembly of AI, Solana, and digital products by Praise Ajayi.',
  openGraph: { title: 'Praise Ajayi — The Assembly', description: 'Ideas into systems. Systems into experiences.', images: [{ url: '/og.png', width: 1200, height: 630 }], type: 'website' },
  twitter: { card: 'summary_large_image', creator: '@sharpmetaa', images: ['/og.png'] },
  icons: { icon: '/icon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
