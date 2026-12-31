import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import { SITE } from '@/lib/seo';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font',
  display: 'swap',
});

export const metadata: Metadata = { metadataBase: new URL(SITE) };
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={poppins.variable}>
      <body>{children}</body>
    </html>
  );
}
