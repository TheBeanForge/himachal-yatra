import { PhoneIcon } from 'lucide-react';
import Link from 'next/link';
import Script from 'next/script';
import { ContactBar, Header } from '@/components/header';
import { getContact } from '@/lib/contact';
import { getSettings } from '@/lib/content';
import { SITE } from '@/lib/seo';
export const dynamic = 'force-dynamic';
export async function generateMetadata() { const v = (await getSettings()).google_verification; return v ? { verification: { google: v } } : {}; }
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, contact] = await Promise.all([getSettings(), getContact()]);
  const clean = (v?: string) => (/^[A-Z0-9-]+$/i.test(v || '') ? v! : ''), ids = process.env.TRACKING === 'on' ? [clean(s.ga4_id), clean(s.ads_id)].filter(Boolean) : [];
  return <><a className="skip" href="#main">Skip to content</a><Header contact={contact} /><main id="main" className="pb-9 has-[>[data-band]:last-child]:pb-0 lg:pb-16">{children}</main>
    <footer className="bg-foreground text-white"><div className="mx-auto max-w-7xl px-4 pt-6 pb-5 md:pt-9">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-10"><div><b className="text-lg">Himachal Safar</b><p className="text-sm text-white/75">{contact.place}</p></div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-4 text-md font-medium md:flex md:gap-7">{[['/trips', 'Tour Packages'], ['/cabs', 'One Way & Round Trip'], ['/certificates', 'Certificates'], ['/contact', 'Contact Us']].map(([h, t]) => <Link key={h} href={h} className="flex min-h-10 items-center no-underline hover:text-white hover:underline md:min-h-7">{t}</Link>)}</nav>
        <div className="flex flex-wrap gap-x-5 text-md font-medium lg:flex-col">{contact.phones.map(p => <a key={p.href} href={p.href} className="flex min-h-10 items-center gap-1.5 whitespace-nowrap no-underline hover:text-white hover:underline md:min-h-7"><PhoneIcon className="size-4 shrink-0" />{p.text}</a>)}</div></div>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 border-t border-white/20 pt-2 text-xs text-white/75 md:mt-6 md:pt-3 md:text-sm"><nav aria-label="Policies" className="flex flex-wrap gap-x-4">{[['/cancellation', 'Cancellation'], ['/terms', 'Terms'], ['/privacy', 'Privacy']].map(([h, t]) => <Link key={h} href={h} className="flex min-h-9 items-center no-underline hover:text-white hover:underline">{t}</Link>)}</nav><span className="md:order-first">© {new Date().getFullYear()} Himachal Safar</span></div></div></footer>
    <ContactBar contact={contact} site={SITE} />
    {ids.length > 0 && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${ids[0]}`} strategy="afterInteractive" /><Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());${ids.map(i => `gtag('config','${i}');`).join('')}`}</Script></>}</>;
}
