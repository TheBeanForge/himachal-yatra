import Image from 'next/image';
import Link from 'next/link';
import { Hero, JsonLd } from '@/components/parts';
import { getGuides } from '@/lib/content';
import { photo } from '@/lib/format';
import { crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/guides');
export default async function Guides() {
  const list = await getGuides();
  return <><JsonLd data={crumbs([['Guides', '/guides']])} /><Hero img="/photos/trek.webp" title="Himachal travel guides" text="Things we tell our own guests before they pack." crumbs={[['Guides']]} />
    <section className="sec"><div className="grid" style={{ ['--min' as string]: '300px', rowGap: 36 }}>{list.map(g => <Link key={g.id} href={`/guides/${g.slug}`} className="gcard"><div className="pic"><Image src={photo(g.photo)} alt="" fill sizes="(max-width:700px) 92vw, 400px" quality={70} /></div><h2 style={{ fontSize: 23 }}>{g.title}</h2><p className="mute" style={{ marginTop: 4 }}>{g.summary}</p></Link>)}</div></section></>;
}
