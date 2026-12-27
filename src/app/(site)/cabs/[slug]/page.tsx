import type { Metadata } from 'next';
import Link from 'next/link';
import { gone } from '@/lib/gone';
import { Hero, JsonLd, Prose, TripCard } from '@/components/parts';
import { Price } from '@/components/price';
import { getCabRoutes, getPlaces, getRules, getTrips, getVehicles, type CabRoute } from '@/lib/content';
import { lines, photo, rs } from '@/lib/format';
import { abs, crumbs, faqLd, meta, SITE } from '@/lib/seo';
type P = { params: Promise<{ slug: string }> };
const find = async (p: P['params']) => { const { slug } = await p; return (await getCabRoutes()).find(t => t.slug === slug); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await find(params); if (!r) return {};
  return meta({ path: `/cabs/${r.slug}`, title: r.seoTitle || `${r.name} Taxi`, description: r.seoDescription || `Private cab for ${r.name}, about ${r.km} and ${r.duration} by road.` });
}
const faqs = (r: CabRoute, low: string) => [[`How far is ${r.to} from ${r.from}?`, `About ${r.km} by road.`], [`How long does the drive take?`, `Usually ${r.duration}. Holiday traffic, rain and snow can add time.`], ...(low ? [[`What does a ${r.from} to ${r.to} cab cost?`, `Cabs are priced by the day, from ${low} per day plus tax. We confirm the full fare for your dates before you book.`]] : [])];
export default async function RoutePage({ params }: P) {
  const r = await find(params); if (!r) return gone(`/cabs/${(await params).slug}`);
  const [cabs, places, trips, routes, rules] = await Promise.all([getVehicles(), getPlaces(), getTrips(), getCabRoutes(), getRules()]);
  const place = places.find(p => p.key === r.dest), own = trips.filter(t => t.dest === r.dest).slice(0, 4), low = cabs.length ? rs(Math.min(...cabs.map(c => c.rate))) : '', qa = faqs(r, low);
  return <><JsonLd data={crumbs([['Cabs', '/cabs'], [r.name, `/cabs/${r.slug}`]])} /><JsonLd data={faqLd(qa)} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Taxi service', name: `${r.name} taxi`, url: abs(`/cabs/${r.slug}`), provider: { '@type': 'TravelAgency', '@id': SITE + '/#travelagency', name: 'Himachal Safar' }, areaServed: [r.from, r.to].filter(Boolean).map(name => ({ '@type': 'City', name })) }} />
    <Hero img={photo(place?.photo, '/photos/road.webp')} title={`${r.name} taxi`} text={`About ${r.km} and ${r.duration} by road, in your own cab with a mountain driver.`} crumbs={[['Cabs', '/cabs'], [r.name]]} />
    <section className="sec split"><div className="main stack" style={{ gap: 40 }}>{r.about && <Prose text={r.about} />}{cabs.length > 0 && <div><h2 style={{ marginBottom: 14 }}>Cabs for this route</h2><div className="scroll"><table className="t cabt"><thead><tr><th scope="col">Cab</th><th scope="col">Seats</th><th scope="col">Per day</th></tr></thead><tbody>{cabs.map(c => <tr key={c.id}><th scope="row">{c.name}</th><td>{c.seats}, plus driver</td><td><b className="rate"><Price now={c.rate} was={c.was} /></b></td></tr>)}</tbody></table></div></div>}{r.stops && <div><h2 style={{ marginBottom: 12 }}>Good places to stop</h2><ul className="ticks">{lines(r.stops).map(x => <li key={x}>{x}</li>)}</ul></div>}<div><h2 style={{ marginBottom: 16 }}>Asked about this route</h2>{qa.map(([q, a]) => <details className="day" key={q} open><summary>{q}</summary><p>{a}</p></details>)}</div></div>
      <aside className="side quote sticky"><h2 style={{ fontSize: 27 }}>Book this cab</h2><p style={{ margin: '8px 0 18px' }}>Send your date and group size. We confirm the fare on WhatsApp, and you pay {rules.advancePct}% only after that.</p><Link className="btn white" href="/book?days=2">Ask for a fare</Link></aside></section>
    {own.length > 0 && <section className="sec soft"><h2 style={{ marginBottom: 24 }}>Make it a full trip</h2><div className="grid swipe" style={{ ['--min' as string]: '230px' }}>{own.map(t => <TripCard key={t.id} t={t} />)}</div></section>}
    <section className="sec"><h2 style={{ marginBottom: 14 }}>Other cab routes</h2><div className="chips">{routes.filter(x => x.id !== r.id).map(x => <Link className="chip" key={x.id} href={`/cabs/${x.slug}`}>{x.name}</Link>)}</div></section></>;
}
