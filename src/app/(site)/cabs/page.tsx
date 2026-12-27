import Link from 'next/link';
import { Hero, JsonLd } from '@/components/parts';
import { CabQuote } from '@/components/site';
import { Price } from '@/components/price';
import { getCabRoutes, getRules, getVehicles } from '@/lib/content';
import { today } from '@/lib/format';
import { abs, crumbs, pageMeta, SITE } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/cabs');
export default async function Cabs() {
  const [cabs, rules, routes] = await Promise.all([getVehicles(), getRules(), getCabRoutes()]);
  return <><JsonLd data={crumbs([['Cabs', '/cabs']])} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Taxi service', name: 'Private cab with driver in Himachal Pradesh', url: abs('/cabs'), provider: { '@type': 'TravelAgency', '@id': SITE + '/#travelagency', name: 'Himachal Safar' }, areaServed: { '@type': 'State', name: 'Himachal Pradesh' }, ...(cabs.length ? { offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: Math.min(...cabs.map(c => c.rate)), highPrice: Math.max(...cabs.map(c => c.rate)), offerCount: cabs.length } } : {}) }} />
    <Hero img="/photos/road.webp" alt="A road through green fields in Himachal" title="Himachal taxi service with a mountain driver" text="Take a cab with a trip, or hire one by the day and choose your own stops." crumbs={[['Cabs']]} />
    <section className="sec"><h2 style={{ marginBottom: 18 }}>Cab rates per day</h2>{cabs.length ? <><div className="scroll"><table className="t cabt" style={{ fontSize: 18 }}><thead><tr><th scope="col">Cab</th><th scope="col">Seats</th><th scope="col">Best for</th><th scope="col">Per day</th></tr></thead><tbody>{cabs.map(c => <tr key={c.id}><th scope="row">{c.name}</th><td>{c.seats}, plus driver</td><td>{c.bestFor}</td><td><b className="rate"><Price now={c.rate} was={c.was} /></b></td></tr>)}</tbody></table></div><p className="mute" style={{ marginTop: 14 }}>Tax is added to these rates.</p></> : <p className="lead">Ask us for today’s cab rates. <Link href="/contact">Contact us</Link></p>}</section>
    {rules.cabs.length > 0 && <section className="sec deep"><CabQuote rules={rules} start={today()} /></section>}
    {routes.length > 0 && <section className="sec"><h2 style={{ marginBottom: 22 }}>Popular cab routes</h2><div className="grid" style={{ gap: 14 }}>{routes.map(r => <Link key={r.id} href={`/cabs/${r.slug}`} className="road" style={{ textDecoration: 'none' }}><h3>{r.name}</h3><p className="mute">{r.km}, {r.duration}</p></Link>)}</div></section>}</>;
}
