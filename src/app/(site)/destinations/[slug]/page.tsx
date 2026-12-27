import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { gone } from '@/lib/gone';
import { Hero, JsonLd, TripCard } from '@/components/parts';
import { Price } from '@/components/price';
import { getCabRoutes, getGallery, getPlaces, getTrips } from '@/lib/content';
import { photo } from '@/lib/format';
import { abs, crumbs, meta } from '@/lib/seo';
type P = { params: Promise<{ slug: string }> };
const find = async (p: P['params']) => { const { slug } = await p; return (await getPlaces()).find(t => t.key === slug); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await find(params); if (!p) return {};
  return meta({ path: `/destinations/${p.key}`, title: p.seoTitle || `${p.name} Tour Packages`, description: p.seoDescription || `${p.name}: ${p.tagline} What to see, when to go and tour packages with private cab.`, image: photo(p.photo) });
}
export default async function PlacePage({ params }: P) {
  const p = await find(params); if (!p) return gone(`/destinations/${(await params).slug}`);
  const [all, routes, gallery] = await Promise.all([getTrips(), getCabRoutes(), getGallery(p.key)]);
  const word = p.name.split(' ')[0].toLowerCase(), trips = all.filter(t => t.dest === p.key || t.places.some(x => x.toLowerCase().includes(word))), cabs = routes.filter(r => r.dest === p.key);
  return <><JsonLd data={crumbs([['Destinations', '/destinations'], [p.name, `/destinations/${p.key}`]])} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'TouristDestination', name: p.name, description: p.seoDescription || p.tagline, url: abs(`/destinations/${p.key}`), image: abs(photo(p.photo)), containedInPlace: { '@type': 'State', name: 'Himachal Pradesh' }, includesAttraction: p.highlights.map(h => ({ '@type': 'TouristAttraction', name: h[0], description: h[1] })) }} />
    <Hero img={photo(p.photo)} alt={`${p.name}, Himachal Pradesh`} height={680} title={p.name} text={<>{p.tagline}{p.altitude ? ` ${p.altitude.toLocaleString('en-IN')} m above the sea.` : ''}</>} crumbs={[['Destinations', '/destinations'], [p.name]]}>{trips.length > 0 && <div className="cards">{trips.slice(0, 3).map(t => <Link key={t.id} className="pcard" href={`/trips/${t.slug}`}><Image src={photo(t.photo)} alt="" fill sizes="225px" quality={70} /><span><b>{t.name}</b>{t.days} days, <Price now={t.perPerson} was={t.was} /></span></Link>)}</div>}</Hero>
    <section className="sec grid wide" style={{ ['--min' as string]: '340px' }}><div><h2 style={{ marginBottom: 14 }}>About {p.name}</h2><div className="stack">{p.about.split(/\n\s*\n/).map((x, i) => <p key={i} style={{ fontSize: 18 }}>{x}</p>)}</div></div>{p.roads.length > 0 && <div><h2 style={{ marginBottom: 14 }}>How to reach {p.name}</h2><div className="scroll"><table className="t"><thead><tr><th scope="col">From</th><th scope="col">Distance</th><th scope="col">By road</th></tr></thead><tbody>{p.roads.map(r => <tr key={r[0]}><th scope="row">{r[0]}</th><td>{r[1]}</td><td>{(r[2] || '').replace('hrs', 'hours')}</td></tr>)}</tbody></table></div>{cabs.length > 0 && <p style={{ marginTop: 12 }}>{cabs.map((r, i) => <span key={r.slug}>{i > 0 && ' · '}<Link href={`/cabs/${r.slug}`}>{r.name} taxi</Link></span>)}</p>}</div>}</section>
    {p.highlights.length > 0 && <section className="sec pale"><h2 style={{ marginBottom: 26 }}>What to see in {p.name}</h2><div className="grid wide" style={{ ['--min' as string]: '290px', gap: 28 }}>{p.highlights.map(h => <div key={h[0]}><h3 style={{ marginBottom: 4 }}>{h[0]}</h3><p>{h[1]}</p></div>)}</div></section>}
    {trips.length > 0 && <section className="sec"><h2 style={{ marginBottom: 24 }}>{p.name} tour packages</h2><div className="grid swipe" style={{ ['--min' as string]: '240px', rowGap: 34 }}>{trips.map(t => <TripCard key={t.id} t={t} />)}</div></section>}
    {(p.seasons.length > 0 || p.notes.length > 0) && <section className="sec soft"><h2 style={{ marginBottom: 24 }}>{p.seasons.length ? `Best time to visit ${p.name}` : 'Know before you go'}</h2><div className="grid wide" style={{ gap: 28 }}>{[...p.seasons, ...p.notes].map(x => <div key={x[0]}><h3 style={{ marginBottom: 4 }}>{x[0]}</h3><p>{x[1]}</p></div>)}</div></section>}
    {gallery.length > 0 && <section className="sec"><h2 style={{ marginBottom: 24 }}>{p.name} in pictures</h2><div className="grid" style={{ gap: 12 }}>{gallery.map(g => <div className="pic" key={g.id} style={{ height: 230 }}><Image src={photo(g.photo)} alt={g.caption || `${p.name} photo`} fill sizes="(max-width:700px) 92vw, 380px" quality={70} /></div>)}</div></section>}
    <section className="sec deep"><div className="wrap" style={{ justifyContent: 'space-between' }}><h2>Ready for {p.name}?</h2><Link className="btn white" href={trips[0] ? `/book?trip=${trips[0].slug}` : '/book'}>Plan my trip</Link></div></section></>;
}
