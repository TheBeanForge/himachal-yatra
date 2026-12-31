import type { Metadata } from 'next';
import Link from 'next/link';
import { gone } from '@/lib/gone';
import { Faqs, Hero, JsonLd, TripCard, TripGrid } from '@/components/parts';
import { TripQuote } from '@/components/request-form';
import { getCities, getGallery, getRules, getTrips } from '@/lib/content';
import { addDays, isDate, lines, monthRange, photo, rs, today } from '@/lib/format';
import { FileTextIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { abs, crumbs, faqLd, meta, SITE } from '@/lib/seo';
type P = { params: Promise<{ slug: string }> };
const find = async (p: P['params']) => { const { slug } = await p; return (await getTrips()).find(t => t.slug === slug); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = await find(params); if (!t) return {};
  return meta({ path: `/trips/${t.slug}`, title: t.seoTitle || `${t.name} Tour Package${t.days ? `, ${t.days} Days` : ''}`, description: t.seoDescription || `${t.name} tour package${t.days ? ` for ${t.days} days` : ''}${t.perPerson ? ` from ${rs(t.perPerson)} per person` : ''}, with private cab, driver and stay. ${t.summary || t.places.join(', ')}`, image: photo(t.photo) });
}
export default async function TripPage({ params, searchParams }: P & { searchParams: Promise<Record<string, string | undefined>> }) {
  const t = await find(params); if (!t) return gone(`/trips/${(await params).slug}`);
  const [rules, all, cities, gallery] = await Promise.all([getRules(), getTrips(), getCities(), getGallery(t.dest)]), now = today(), q = await searchParams;
  const heights = t.itinerary.map(d => Number(d[2]) || 0), top = Math.max(...heights, 1), more = all.filter(x => x.id !== t.id).sort((a, b) => Number(b.dest === t.dest) - Number(a.dest === t.dest) || Number(b.type === t.type) - Number(a.type === t.type)).slice(0, 4);
  const trail: [string, string][] = [['Tour Packages', '/trips'], [t.name, `/trips/${t.slug}`]];
  return <><JsonLd data={crumbs(trail)} /><JsonLd data={faqLd(t.faqs)} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'TouristTrip', '@id': abs(`/trips/${t.slug}#trip`), name: `${t.name} tour package${t.days ? `, ${t.days} days` : ''}`, description: t.summary || t.seoDescription || t.places.join(', '), url: abs(`/trips/${t.slug}`), image: abs(photo(t.photo)), touristType: ['Families', 'Couples', 'Friends'], provider: { '@id': SITE + '/#travelagency', '@type': 'TravelAgency', name: 'Himachal Safar', url: SITE + '/' }, itinerary: { '@type': 'ItemList', numberOfItems: t.itinerary.length, itemListElement: t.itinerary.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: `Day ${i + 1}: ${d[0]}`, description: d[1] })) }, ...(t.perPerson > 0 && { offers: { '@type': 'Offer', url: abs(`/trips/${t.slug}`), price: t.perPerson, priceCurrency: 'INR', availability: 'https://schema.org/InStock', description: 'Starting price per person. Cab and tax are added for the group.' } }) }} />
    <Hero img={photo(t.photo)} alt={`${t.name}, Himachal`} title={`${t.name} tour package`} text={<>{t.days > 0 && `${t.days} days, ${t.nights} nights. `}{t.summary || t.places.join(' • ')}</>} crumbs={[['Tour Packages', '/trips'], [t.name]]} />
    <section className="page-sec grid grid-cols-1 items-start gap-7 !mt-4 lg:!mt-16 lg:gap-10 lg:grid-cols-[1fr_380px]"><div className="flex flex-col gap-7 lg:gap-12">
      <dl className="facts">{t.days > 0 && <div><dt>Length</dt><dd>{t.days} days</dd></div>}<div><dt>Cab</dt><dd>{t.minSeats >= 7 ? 'SUV or bigger' : 'Private, any size'}</dd></div><div><dt>Runs</dt><dd>{monthRange(t.months)}</dd></div>{top > 1 && <div><dt>Highest point</dt><dd>{top.toLocaleString('en-IN')} m</dd></div>}</dl>
      {t.itinerary.length > 0 && <div><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2>Day by day</h2><Button asChild variant="secondary" className="px-3.5 text-md no-underline"><a href={`/trips/${t.slug}/plan`} target="_blank" rel="noopener"><FileTextIcon />Day plan PDF</a></Button></div>{t.itinerary.map((d, i) => <details className="day" key={i} open={i === 0}><summary><span>Day {i + 1}</span><span>{d[0]}</span></summary>{d[1] && <p>{d[1]}</p>}</details>)}</div>}
      <div className="cols-auto wide" style={{ ['--min' as string]: '210px' }}>{t.included && <div><h2 style={{ fontSize: 'calc(24px * var(--fit))', marginBottom: 6 }}>Included</h2><ul className="ticks">{lines(t.included).map(x => <li key={x}>{x}</li>)}</ul></div>}{t.notIncluded && <div><h2 style={{ fontSize: 'calc(24px * var(--fit))', marginBottom: 6 }}>Not included</h2><ul className="ticks">{lines(t.notIncluded).map(x => <li key={x}>{x}</li>)}</ul></div>}{t.packing && <div><h2 style={{ fontSize: 'calc(24px * var(--fit))', marginBottom: 6 }}>Pack this</h2><ul className="ticks">{lines(t.packing).map(x => <li key={x}>{x}</li>)}</ul></div>}</div>
      <div><h2 style={{ marginBottom: 12 }}>When to go and where we pick you up</h2><p className="lead">{t.months.length ? `The road is usually open from ${monthRange(t.months)}.` : 'This trip runs all year, with the route adjusted for snow and rain.'} We pick you up from {cities.slice(0, 6).map(c => c.name).join(', ')} and more.</p></div>
      {gallery.length > 0 && <div><h2 style={{ marginBottom: 14 }}>Photos</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{gallery.map(g => <div key={g.id} className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted"><Image src={photo(g.photo)} alt={g.caption || `${t.name} photo`} fill sizes="(max-width:640px) 46vw, 260px" quality={70} className="object-cover" /></div>)}</div></div>}
      <p>Plans change. Read our <Link href="/cancellation" className="font-semibold text-sky">cancellation policy</Link>.</p>
      <Faqs list={t.faqs} title="Asked about this trip" /></div>
      <aside className="order-first lg:order-none"><TripQuote city={cities.some(c => c.id === Number(q.from)) ? q.from! : ''} people={Math.max(1, Math.min(17, Math.floor(Number(q.people)) || 4))} trip={{ name: t.name, slug: t.slug, perPerson: t.perPerson, was: t.was, days: t.days, minSeats: t.minSeats, months: t.months }} rules={rules} min={now} start={q.date && isDate(q.date) && q.date >= now ? q.date : addDays(now, 14)} /></aside></section>
    <section className="page-sec"><h2 className="mb-4 text-2xl lg:text-4xl">You may also like</h2><TripGrid>{more.map(x => <TripCard key={x.id} t={x} />)}</TripGrid></section></>;
}
