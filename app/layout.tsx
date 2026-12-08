import type { Metadata, Viewport } from 'next';
import { Instrument_Serif } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import { siteUrl } from '../lib/site';

const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const sans = localFont({ src: '../public/fonts/dm-sans.woff2', weight: '400 700', variable: '--font-sans', display: 'swap' });
const mono = localFont({ src: '../public/fonts/ibm-plex-mono.woff2', weight: '400', variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Praise Ajayi — Products are more than pixels',
  description: 'Product designer and full-stack developer. Walk a cinematic museum of AI, Solana, and digital products by Praise Ajayi.',
  openGraph: { title: 'Praise Ajayi — The Museum', description: 'Products are more than pixels.', images: [{ url: '/og.png', width: 1200, height: 630 }], type: 'website' },
  twitter: { card: 'summary_large_image', creator: '@sharpmetaa', images: ['/og.png'] },
  icons: { icon: '/icon.svg' },
};
export const viewport: Viewport = { themeColor: '#030409' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}><body>{children}</body></html>;
}
