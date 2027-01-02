import { PhoneIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Script from 'next/script';
import { ContactBar, Header } from '@/components/header';
import { getContact } from '@/lib/contact';
import { QuickBook } from '@/components/quick-book';
import { getSettings, getSpecials, getTracking, getTrips } from '@/lib/content';
import { SITE } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const v = (await getSettings()).google_verification;
  return v ? { verification: { google: v } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [tracking, contact, trips, specials] = await Promise.all([
    getTracking(),
    getContact(),
    getTrips(),
    getSpecials(),
  ]);
  const tours = [
    ...trips.map(t => ({
      value: t.slug,
      name: t.name,
      days: t.days,
      sedan: t.sedan,
      was: t.was,
      pickup: t.pickup,
      people: 4,
      months: t.months,
      special: false,
      packs: [],
    })),
    ...specials.map(t => ({
      value: `special:${t.slug}`,
      name: t.name,
      days: 0,
      sedan: 0,
      was: 0,
      pickup: '',
      people: t.people,
      months: [],
      special: true,
      packs: t.packs,
    })),
  ];
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header contact={contact} />
      <main id="main" className="pb-9 has-[>[data-band]:last-child]:pb-0 lg:pb-16">
        {children}
      </main>
      {/* The same grid is used in both rows, so everything lines up. */}
      <footer className="bg-navy text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-2.5 pt-4 pb-3 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-8 lg:py-6">
            <div className="flex items-center gap-3">
              <Image src="/assets/logo/logo-192.png" alt="" width={48} height={48} className="size-11 lg:size-12" />
              <div>
                <b className="text-lg leading-snug font-semibold tracking-[0.08em] uppercase">Himachal Safar</b>
                <p className="text-sm text-white/75">{contact.place}</p>
              </div>
            </div>
            <nav
              aria-label="Footer"
              className="grid grid-cols-[auto_auto] justify-between gap-x-3 text-md font-medium max-[359px]:text-sm min-[360px]:grid-cols-2 min-[360px]:justify-normal sm:grid-cols-[repeat(4,auto)] sm:justify-between lg:flex lg:gap-8"
            >
              {[
                ['/trips', 'Tour Packages'],
                ['/cabs', 'One Way & Round Trip'],
                ['/certificates', 'Certificates'],
                ['/contact', 'Contact Us'],
              ].map(([h, t]) => (
                <Link
                  key={h}
                  href={h}
                  className="flex min-h-9 items-center whitespace-nowrap no-underline hover:text-white hover:underline"
                >
                  {t}
                </Link>
              ))}
            </nav>
            <div className="grid grid-cols-[auto_auto] justify-between gap-x-3 text-md font-medium max-[359px]:text-sm min-[360px]:grid-cols-2 min-[360px]:justify-normal sm:grid-cols-[repeat(4,auto)] sm:justify-between lg:flex lg:flex-col lg:items-end">
              {contact.phones.map(p => (
                <a
                  key={p.href}
                  href={p.href}
                  className="flex min-h-9 items-center gap-1.5 whitespace-nowrap no-underline hover:text-white hover:underline lg:min-h-8"
                >
                  <PhoneIcon className="size-4 shrink-0" />
                  {p.text}
                </a>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-white/20 py-1 text-xs text-white/75 md:text-sm lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-8 lg:py-3">
            <span>© {new Date().getFullYear()} Himachal Safar</span>
            <nav aria-label="Policies" className="flex gap-x-4 lg:gap-x-8">
              {[
                ['/cancellation', 'Cancellation'],
                ['/terms', 'Terms'],
                ['/privacy', 'Privacy'],
              ].map(([h, t]) => (
                <Link
                  key={h}
                  href={h}
                  className="flex min-h-9 items-center no-underline hover:text-white hover:underline"
                >
                  {t}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </footer>
      <QuickBook tours={tours} contact={contact} ads={tracking.ads} />
      <ContactBar contact={contact} site={SITE} />
      {tracking.ids.length > 0 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${tracking.ids[0]}`} strategy="afterInteractive" />
          <Script
            id="gtag"
            strategy="afterInteractive"
          >{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());${tracking.ids.map(i => `gtag('config','${i}');`).join('')}`}</Script>
        </>
      )}
    </>
  );
}
