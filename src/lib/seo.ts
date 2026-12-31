import 'server-only';
import type { Metadata } from 'next';
import { getPages, getSettings, isPlaceholderPhone, type Pair, type Review } from './content';

export const SITE = (process.env.SITE_URL || 'http://localhost:3100').replace(/\/+$/, '');
export const BRAND = 'Himachal Safar';
export const abs = (p: string) => (p.startsWith('http') ? p : SITE + p);
const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…');

export function meta(o: { path: string; title: string; description: string; image?: string }): Metadata {
  const title = o.title.includes(BRAND) ? o.title : `${o.title} | ${BRAND}`;
  const description = clip(o.description, 300);
  const image = abs(o.image || '/assets/photos/share-manali.jpg');
  return {
    metadataBase: new URL(SITE),
    title,
    description,
    alternates: { canonical: abs(o.path) },
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      type: 'website',
      siteName: BRAND,
      locale: 'en_IN',
      url: abs(o.path),
      title,
      description,
      images: [{ url: image, alt: o.title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export async function pageMeta(path: string, image?: string): Promise<Metadata> {
  const p = (await getPages()).find(x => x.path === path);
  return meta({
    path,
    title: p?.title || p?.name || BRAND,
    description: p?.description || 'Private Himachal trips with cab, driver and stay.',
    image,
  });
}

export const crumbs = (list: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...list].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: abs(path),
  })),
});

export const faqLd = (f: Pair[]) =>
  f.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: f.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      }
    : null;

export async function agencyLd(reviews: Review[] = []) {
  const s = await getSettings();
  const phone = isPlaceholderPhone(s.agency_phone || '') ? undefined : s.agency_phone;
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': SITE + '/#travelagency',
    name: BRAND,
    url: SITE + '/',
    logo: abs('/assets/logo/logo-512.png'),
    image: abs('/assets/photos/share-manali.jpg'),
    description: 'Private Himachal trips with cab, driver and stay, planned from Bilaspur.',
    telephone: phone,
    email: s.agency_email || undefined,
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    knowsLanguage: ['en', 'hi'],
    founder: (s.founders || '')
      .split(/&|,/)
      .map(n => n.trim())
      .filter(Boolean)
      .map(name => ({ '@type': 'Person', name })),
    address: {
      '@type': 'PostalAddress',
      addressLocality: (s.agency_location || 'Bilaspur').split(',')[0].trim(),
      addressRegion: 'Himachal Pradesh',
      addressCountry: 'IN',
    },
    areaServed: [
      'Manali',
      'Shimla',
      'Dharamshala',
      'Dalhousie',
      'Spiti Valley',
      'Kullu',
      'Kasol',
      'McLeod Ganj',
      'Khajjiar',
      'Chandigarh',
      'Delhi',
    ].map(name => ({ '@type': 'Place', name })),
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    contactPoint: phone
      ? {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          telephone: phone,
          areaServed: 'IN',
          availableLanguage: ['English', 'Hindi'],
        }
      : undefined,
    sameAs: [s.social_facebook, s.social_instagram, s.social_youtube, s.google_profile].filter(Boolean),
    // Only real, approved reviews that are visible on the page.
    ...(reviews.length
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1),
            reviewCount: reviews.length,
            bestRating: 5,
            worstRating: 1,
          },
          review: reviews.slice(0, 5).map(r => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.name },
            reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
            reviewBody: r.text,
          })),
        }
      : {}),
  };
}
