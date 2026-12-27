import Image from 'next/image';
import { StoryForm } from '@/components/forms';
import { Hero, JsonLd, Stars } from '@/components/parts';
import { getReviews } from '@/lib/content';
import { photo } from '@/lib/format';
import { agencyLd, crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/stories');
export default async function Stories() {
  const list = await getReviews();
  return <><JsonLd data={crumbs([['Stories', '/stories']])} />{list.length > 0 && <JsonLd data={await agencyLd(list)} />}<Hero img="/photos/camp.webp" alt="Tents on a ridge at sunset" title="Told by the people who went" text="Only guests who travelled with us, in their own words." crumbs={[['Stories']]} />
    {list.length > 0 && <section className="sec"><div className="grid top" style={{ ['--min' as string]: '300px' }}>{list.map(r => <figure className="review" key={r.id}>{r.photo && <div className="pic" style={{ height: 230, marginBottom: 16 }}><Image src={photo(r.photo)} alt={`Photo from ${r.name}`} fill sizes="380px" quality={70} /></div>}<Stars n={r.rating} /><blockquote>{r.text}</blockquote><figcaption><b>{r.name}</b>{r.city && `, ${r.city}`}<br />{r.route}</figcaption></figure>)}</div></section>}
    <section className="sec deep"><div className="grid wide" style={{ ['--min' as string]: '340px' }}><div><h2>Been with us? Tell the next family</h2><p className="lead" style={{ marginTop: 12 }}>What surprised you, what you would skip, and which stop the children still talk about.</p></div><div className="quote" style={{ padding: 0 }}><StoryForm /></div></div></section></>;
}
