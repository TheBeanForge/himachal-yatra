import Image from 'next/image';
import Link from 'next/link';
import { Hero, JsonLd } from '@/components/parts';
import { Price } from '@/components/price';
import { getPlaces, getTrips } from '@/lib/content';
import { photo } from '@/lib/format';
import { crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/destinations');
export default async function Places() {
  const [places, trips] = await Promise.all([getPlaces(), getTrips()]);
  return <><JsonLd data={crumbs([['Destinations', '/destinations']])} /><Hero img="/photos/green.webp" title="Places to visit in Himachal" text="Five places, from a tea-garden town to a high desert. Start with the one that sounds like you." crumbs={[['Destinations']]} />
    <section className="sec">{places.map(p => { const own = trips.filter(t => t.dest === p.key).sort((a, b) => a.perPerson - b.perPerson); return <article className="line" key={p.key}><div className="ph" style={{ height: 230, maxWidth: 420, flexBasis: 320 }}><Image src={photo(p.photo)} alt={`${p.name}, Himachal Pradesh`} fill sizes="(max-width:700px) 92vw, 420px" quality={70} /></div><div className="txt"><h2 style={{ fontSize: 32 }}><Link href={`/destinations/${p.key}`}>{p.name}</Link></h2>{p.altitude && <b>{p.altitude.toLocaleString('en-IN')} m</b>}<p className="lead" style={{ marginTop: 6 }}>{p.tagline}</p>{own.length > 0 && <p className="mute">{own.length} {own.length === 1 ? 'trip' : 'trips'}, from <b><Price now={own[0].perPerson} was={own[0].was} /></b> per person</p>}</div><Link className="btn soft" href={`/destinations/${p.key}`} aria-label={`Explore ${p.name}`}>Explore</Link></article>; })}</section></>;
}
