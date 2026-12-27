import Link from 'next/link';
import Script from 'next/script';
import { MailForm } from '@/components/forms';
import { Header } from '@/components/site';
import { getCabRoutes, getPlaces, getSettings, isPlaceholderPhone } from '@/lib/content';
export const dynamic = 'force-dynamic';
export async function generateMetadata() { const v = (await getSettings()).google_verification; return v ? { verification: { google: v } } : {}; }
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, places, routes] = await Promise.all([getSettings(), getPlaces(), getCabRoutes()]);
  const phone = isPlaceholderPhone(s.agency_phone || '') ? '' : s.agency_phone, wa = (s.agency_whatsapp || '').replace(/\D/g, ''), chat = wa && !isPlaceholderPhone(wa) ? `https://wa.me/${wa}?text=${encodeURIComponent('Hi, I would like to plan a Himachal trip.')}` : '';
  const clean = (v?: string) => (/^[A-Z0-9-]+$/i.test(v || '') ? v! : ''), ids = process.env.TRACKING === 'on' ? [clean(s.ga4_id), clean(s.ads_id)].filter(Boolean) : [];
  const social = ([['Facebook', s.social_facebook], ['Instagram', s.social_instagram], ['YouTube', s.social_youtube]] as const).filter(x => /^https:\/\//.test(x[1] || ''));
  return <><a className="skip" href="#main">Skip to content</a><Header /><main id="main">{children}</main>
    <footer className="foot"><div className="grid cols" style={{ ['--min' as string]: '190px', gap: 32 }}>
      <div><b style={{ fontSize: 24 }}>Himachal Safar</b><p style={{ margin: '8px 0 14px' }}>Private mountain trips from {s.agency_location || 'Bilaspur, Himachal Pradesh'}, since 2016.</p>{phone && <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}><b style={{ fontSize: 21 }}>{phone}</b></a>}{chat && <a href={chat} rel="noopener">WhatsApp us, 9am to 9pm</a>}{s.agency_email && <a href={`mailto:${s.agency_email}`}>{s.agency_email}</a>}</div>
      <nav aria-label="Places"><h2>Places</h2>{places.map(p => <Link key={p.key} href={`/destinations/${p.key}`}>{p.name}</Link>)}<Link href="/trips">All tour packages</Link></nav>
      <nav aria-label="Cab routes"><h2>Cab routes</h2>{routes.slice(0, 6).map(r => <Link key={r.slug} href={`/cabs/${r.slug}`}>{r.name} taxi</Link>)}</nav>
      <nav aria-label="Help"><h2>Help</h2>{[['/find-my-trip', 'Find my trip'], ['/roads', 'Which roads are open'], ['/guides', 'Travel guides'], ['/contact', 'Contact and questions'], ['/cancellation', 'Cancellation and refunds'], ['/terms', 'Terms'], ['/privacy', 'Privacy']].map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      <div><MailForm />{social.length > 0 && <div className="wrap" style={{ marginTop: 14 }}>{social.map(([n, h]) => <a key={n} href={h} rel="noopener">{n}</a>)}</div>}</div></div>
      <p className="low"><span>© {new Date().getFullYear()} Himachal Safar</span></p></footer>
    <div className="dock">{phone && <a className="btn soft" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>Call</a>}{chat && <a className="btn soft" href={chat} rel="noopener">WhatsApp</a>}<Link className="btn" href="/book">Plan my trip</Link></div>
    {ids.length > 0 && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${ids[0]}`} strategy="afterInteractive" /><Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());${ids.map(i => `gtag('config','${i}');`).join('')}`}</Script></>}</>;
}
