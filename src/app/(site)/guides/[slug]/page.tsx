import type { Metadata } from 'next';
import Link from 'next/link';
import { gone } from '@/lib/gone';
import { Hero, JsonLd, Prose } from '@/components/parts';
import { getGuides } from '@/lib/content';
import { nice, photo } from '@/lib/format';
import { abs, crumbs, meta, SITE } from '@/lib/seo';
type P = { params: Promise<{ slug: string }> };
const find = async (p: P['params']) => { const { slug } = await p; return (await getGuides()).find(t => t.slug === slug); };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = await find(params); if (!g) return {};
  return meta({ path: `/guides/${g.slug}`, title: g.seoTitle || g.title, description: g.seoDescription || g.summary, image: photo(g.photo), article: { published: g.published, updated: g.updated } });
}
export default async function GuidePage({ params }: P) {
  const g = await find(params); if (!g) return gone(`/guides/${(await params).slug}`);
  const more = (await getGuides()).filter(x => x.id !== g.id).slice(0, 4), org = { '@type': 'TravelAgency', '@id': SITE + '/#travelagency', name: 'Himachal Safar', url: SITE + '/' };
  return <><JsonLd data={crumbs([['Guides', '/guides'], [g.title, `/guides/${g.slug}`]])} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.seoDescription || g.summary, image: abs(photo(g.photo)), datePublished: g.published.replace(' ', 'T') + 'Z', dateModified: g.updated.replace(' ', 'T') + 'Z', author: org, publisher: org, mainEntityOfPage: abs(`/guides/${g.slug}`) }} />
    <Hero img={photo(g.photo)} title={g.title} text={g.summary} height={520} crumbs={[['Guides', '/guides'], [g.title]]} />
    <section className="sec split"><article className="main"><Prose text={g.body} /><p className="mute" style={{ marginTop: 32 }}>Updated {nice(g.updated)}</p></article><aside className="side"><div className="quote"><h2 style={{ fontSize: 27 }}>Want us to plan it?</h2><p style={{ margin: '8px 0 18px' }}>See the full price for your group before you ask.</p><Link className="btn white" href="/trips">See trips</Link></div>{more.length > 0 && <nav className="stack" style={{ marginTop: 28 }} aria-label="More guides"><h2 style={{ fontSize: 22 }}>More guides</h2>{more.map(x => <Link key={x.id} href={`/guides/${x.slug}`}>{x.title}</Link>)}</nav>}</aside></section></>;
}
