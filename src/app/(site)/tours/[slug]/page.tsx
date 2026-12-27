import type { Metadata } from 'next';
import Link from 'next/link';
import { Faqs, Hero, JsonLd, TripCard } from '@/components/parts';
import { TourTiles } from '@/components/tours';
import { getRules, getTours, getTrips } from '@/lib/content';
import { addDays, photo, today } from '@/lib/format';
import { gone } from '@/lib/gone';
import { quote } from '@/lib/quote';
import { abs, crumbs, faqLd, meta } from '@/lib/seo';
type P = { params: Promise<{ slug: string }> };
const find = async (p: P['params']) => { const { slug } = await p; return (await getTours()).find(t => t.slug === slug); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = await find(params); if (!t) return {};
  return meta({ path: `/tours/${t.slug}`, title: t.seoTitle || `${t.name} in Himachal`, description: t.seoDescription || `${t.name} in Himachal with private cab, driver and stay. ${t.tagline}`, image: photo(t.photo) });
}
export default async function TourPage({ params }: P) {
  const t = await find(params); if (!t) return gone(`/tours/${(await params).slug}`);
  const [all, rules, tours] = await Promise.all([getTrips(), getRules(), getTours()]), start = addDays(today(), 14), ask = `/book?tour=${t.slug}`;
  const trips = all.filter(x => t.trips.includes(x.id)), max = Math.max(0, ...rules.cabs.map(c => c.seats)), people = t.people <= max ? t.people : 0;
  return <><JsonLd data={crumbs([['Tour types', '/tours'], [t.name, `/tours/${t.slug}`]])} /><JsonLd data={faqLd(t.faqs)} />{trips.length > 0 && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', name: `${t.name} in Himachal`, itemListElement: trips.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/trips/${x.slug}`), name: `${x.name} tour package` })) }} />}
    <Hero img={photo(t.photo)} height={560} title={t.name} text={t.tagline} crumbs={[['Tour types', '/tours'], [t.name]]}><Link className="btn big" href={ask}>Ask for a plan</Link></Hero>
    <section className="sec grid wide" style={{ ['--min' as string]: '320px' }}><div className="stack">{t.about.split(/\n\s*\n/).filter(Boolean).map((x, i) => <p key={i} style={{ fontSize: 19 }}>{x}</p>)}</div>{t.points.length > 0 && <div className="stack">{t.points.map(p => <div key={p[0]}><h2 style={{ fontSize: 22, marginBottom: 4 }}>{p[0]}</h2><p>{p[1]}</p></div>)}</div>}</section>
    {trips.length > 0 && <section className="sec pale"><div className="head"><h2>Trips that suit you</h2><p className="mute">Change any of these: add a night, skip a stop.</p></div><div className="grid swipe" style={{ ['--min' as string]: '240px', rowGap: 34 }}>{trips.map(x => <TripCard key={x.id} t={x} people={people} total={people ? quote(rules, { perPerson: x.perPerson, days: x.days, people, date: start, minSeats: x.minSeats }).total : undefined} />)}</div></section>}
    <section className="sec deep"><div className="wrap" style={{ justifyContent: 'space-between' }}><div><h2>Tell us your dates and group size</h2><p className="lead">We send a plan and a price. You pay nothing to ask.</p></div><Link className="btn white" href={ask}>Ask for a plan</Link></div></section>
    {t.faqs.length > 0 && <section className="sec"><div style={{ maxWidth: 900 }}><Faqs list={t.faqs} /></div></section>}
    <section className="sec soft"><h2 style={{ marginBottom: 24 }}>Other tour types</h2><TourTiles tours={tours.filter(x => x.id !== t.id)} /></section></>;
}
