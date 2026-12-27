import Image from 'next/image';
import Link from 'next/link';
import { TripFilters } from '@/components/filters';
import { Hero, JsonLd } from '@/components/parts';
import { Price } from '@/components/price';
import { getRules, getTours, getTrips } from '@/lib/content';
import { addDays, isDate, photo, rs, today, monthRange } from '@/lib/format';
import { quote } from '@/lib/quote';
import { abs, crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/trips');
type Q = { date?: string; days?: string; people?: string; type?: string; sort?: string };
export default async function Trips({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams, [trips, rules, tours] = await Promise.all([getTrips(), getRules(), getTours()]);
  const people = Math.max(1, Math.min(17, Number(q.people) || 4)), now = today(), date = q.date && isDate(q.date) && q.date >= now ? q.date : addDays(now, 14);
  const [a, b] = /^\d(-\d+)?$/.test(q.days || '') ? q.days!.split('-').map(Number) : [0, 99], kinds = tours.map(t => ({ slug: t.slug, name: t.name.replace(/ (Tours|Getaways)$/, ''), ids: t.trips.filter(id => trips.some(x => x.id === id)) })).filter(k => k.ids.length > 0 && k.ids.length < trips.length), kind = kinds.find(k => k.slug === q.type), type = kind?.slug ?? '';
  const list = trips.filter(t => t.days >= a && t.days <= (b ?? a) && (!kind || kind.ids.includes(t.id)));
  if (q.sort === 'price') list.sort((x, y) => x.perPerson - y.perPerson); else if (q.sort === 'days') list.sort((x, y) => x.days - y.days);
  return <><JsonLd data={crumbs([['Trips', '/trips']])} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/trips/${t.slug}`), name: `${t.name} tour package` })) }} />
    <Hero img="/photos/ridge.webp" title="Himachal tour packages" text="Every trip has its own cab, driver and stay. Every price is shown before you ask." crumbs={[['Trips']]} />
    <section className="sec"><TripFilters kinds={kinds.map(k => [k.slug, k.name])} v={{ date, days: q.days || '', people, type, sort: q.sort || '' }} min={now} count={list.length} />
      {!list.length && <p className="lead" style={{ marginTop: 16 }}>Nothing matches. <Link href="/trips">See all trips</Link> or <Link href="/contact">ask us for a custom plan</Link>.</p>}
      {list.map((t, i) => { const c = quote(rules, { perPerson: t.perPerson, days: t.days, people, date, minSeats: t.minSeats }); return <article className="line go" key={t.id}><div className="ph"><Image src={photo(t.photo)} alt={`${t.name} trip`} fill sizes="(max-width:700px) 40vw, 310px" quality={70} loading={i < 2 ? 'eager' : 'lazy'} /></div><div className="txt"><h2><Link href={`/trips/${t.slug}`}>{t.name}</Link></h2><b>{t.days} days, {t.nights} nights{t.months.length ? `, ${monthRange(t.months)}` : ''}</b><p className="mute">{t.places.join(', ')}</p></div><div className="cost"><b><Price now={t.perPerson} was={t.was} /></b><span>per person</span><span className="mute">{rs(c.total)} for {people} with cab and tax</span></div><Link className="btn soft" href={`/trips/${t.slug}`} tabIndex={-1} aria-hidden>See trip</Link></article>; })}</section></>;
}
