import { Hero, JsonLd } from '@/components/parts';
import { TourTiles } from '@/components/tours';
import { getTours } from '@/lib/content';
import { abs, crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/tours');
export default async function Tours() {
  const tours = await getTours();
  return <><JsonLd data={crumbs([['Tour types', '/tours']])} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: tours.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/tours/${t.slug}`), name: t.name })) }} />
    <Hero img="/photos/valley.webp" title="Himachal tours for every group" text="Start with who is travelling. We will show the trips that suit them." crumbs={[['Tour types']]} />
    <section className="sec"><TourTiles tours={tours} say /></section></>;
}
