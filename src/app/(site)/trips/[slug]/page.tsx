import type { Metadata } from 'next';
import Link from 'next/link';
import { gone } from '@/lib/gone';
import { Faqs, Hero, JsonLd, TripCard } from '@/components/parts';
import { Profile } from '@/components/profile';
import { TripQuote } from '@/components/site';
import { getCities, getPlaces, getRules, getTrips } from '@/lib/content';
import { addDays, lines, monthRange, photo, rs, today } from '@/lib/format';
import { abs, crumbs, faqLd, meta, SITE } from '@/lib/seo';
type P = { params: Promise<{ slug: string }> };
const find = async (p: P['params']) => { const { slug } = await p; return (await getTrips()).find(t => t.slug === slug); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = await find(params); if (!t) return {};
  return meta({ path: `/trips/${t.slug}`, title: t.seoTitle || `${t.name} Tour Package, ${t.days} Days`, description: t.seoDescription || `${t.name} tour package for ${t.days} days from ${rs(t.perPerson)} per person, with private cab, driver and stay. ${t.summary}`, image: photo(t.photo) });
}
export default async function TripPage({ params }: P) {
  const t = await find(params); if (!t) return gone(`/trips/${(await params).slug}`);
  const [rules, places, all, cities] = await Promise.all([getRules(), getPlaces(), getTrips(), getCities()]), now = today(), place = places.find(p => p.key === t.dest);
  const heights = t.itinerary.map(d => Number(d[2]) || 0), top = Math.max(...heights, 1), more = all.filter(x => x.id !== t.id).sort((a, b) => Number(b.dest === t.dest) - Number(a.dest === t.dest) || Number(b.type === t.type) - Number(a.type === t.type)).slice(0, 4);
  const trail: [string, string][] = [['Trips', '/trips'], [t.name, `/trips/${t.slug}`]];
  return <><JsonLd data={crumbs(trail)} /><JsonLd data={faqLd(t.faqs)} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'TouristTrip', '@id': abs(`/trips/${t.slug}#trip`), name: `${t.name} tour package, ${t.days} days`, description: t.summary || t.seoDescription, url: abs(`/trips/${t.slug}`), image: abs(photo(t.photo)), touristType: ['Families', 'Couples', 'Friends'], provider: { '@id': SITE + '/#travelagency', '@type': 'TravelAgency', name: 'Himachal Safar', url: SITE + '/' }, itinerary: { '@type': 'ItemList', numberOfItems: t.itinerary.length, itemListElement: t.itinerary.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: `Day ${i + 1}: ${d[0]}`, description: d[1] })) }, offers: { '@type': 'Offer', url: abs(`/trips/${t.slug}`), price: t.perPerson, priceCurrency: 'INR', availability: 'https://schema.org/InStock', description: 'Starting price per person. Cab and tax are added for the group.' } }} />
    <Hero img={photo(t.photo)} alt={`${t.name}, Himachal`} height={560} title={`${t.name} tour package`} text={<>{t.days} days, {t.nights} nights. {t.summary}</>} crumbs={[['Trips', '/trips'], [t.name]]} />
    {heights.length > 2 && heights.every(Boolean) && <Profile days={t.itinerary.map((d, i) => ({ title: d[0], text: d[1], m: heights[i] }))} />}
    <section className="sec split"><div className="main stack" style={{ gap: 48 }}>
      <dl className="facts"><div><dt>Length</dt><dd>{t.days} days</dd></div><div><dt>Cab</dt><dd>{t.minSeats >= 7 ? 'SUV or bigger' : 'Private, any size'}</dd></div><div><dt>Runs</dt><dd>{monthRange(t.months)}</dd></div>{top > 1 && <div><dt>Highest point</dt><dd>{top.toLocaleString('en-IN')} m</dd></div>}</dl>
      {t.itinerary.length > 0 && <div><h2 style={{ marginBottom: 18 }}>Day by day</h2>{t.itinerary.map((d, i) => <details className="day" key={i} open><summary><span>Day {i + 1}</span><span>{d[0]}</span></summary>{d[1] && <p>{d[1]}</p>}</details>)}</div>}
      <div className="grid wide" style={{ ['--min' as string]: '210px' }}>{t.included && <div><h2 style={{ fontSize: 24, marginBottom: 10 }}>Included</h2><ul className="ticks">{lines(t.included).map(x => <li key={x}>{x}</li>)}</ul></div>}{t.notIncluded && <div><h2 style={{ fontSize: 24, marginBottom: 10 }}>Not included</h2><ul className="ticks">{lines(t.notIncluded).map(x => <li key={x}>{x}</li>)}</ul></div>}{t.packing && <div><h2 style={{ fontSize: 24, marginBottom: 10 }}>Pack this</h2><ul className="ticks">{lines(t.packing).map(x => <li key={x}>{x}</li>)}</ul></div>}</div>
      <div><h2 style={{ marginBottom: 12 }}>When to go and where we pick you up</h2><p className="lead">{t.months.length ? `The road is usually open from ${monthRange(t.months)}.` : 'This trip runs all year, with the route adjusted for snow and rain.'} We pick you up from {cities.slice(0, 6).map(c => c.name).join(', ')} and more. <Link href="/roads">Check which roads are open</Link>{place && <> or read more about <Link href={`/destinations/${place.key}`}>{place.name}</Link></>}.</p></div>
      <Faqs list={t.faqs} title="Asked about this trip" /></div>
      <aside className="side"><TripQuote trip={{ slug: t.slug, perPerson: t.perPerson, was: t.was, days: t.days, minSeats: t.minSeats, months: t.months }} rules={rules} min={now} start={addDays(now, 14)} /></aside></section>
    <section className="sec soft"><h2 style={{ marginBottom: 24 }}>You may also like</h2><div className="grid swipe" style={{ ['--min' as string]: '230px' }}>{more.map(x => <TripCard key={x.id} t={x} />)}</div></section></>;
}
