import { Hero, JsonLd } from '@/components/parts';
import { Finder } from '@/components/site';
import { getTrips } from '@/lib/content';
import { photo, today } from '@/lib/format';
import { crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/find-my-trip');
export default async function Find() {
  const trips = await getTrips();
  return <><JsonLd data={crumbs([['Find my trip', '/find-my-trip']])} /><Hero img="/photos/valley.webp" title="Three taps to your trip" text="Choose a mood, your days and your month." crumbs={[['Find my trip']]} /><section className="sec"><Finder month={Number(today().slice(5, 7))} trips={trips.map(t => ({ slug: t.slug, name: t.name, days: t.days, price: t.perPerson, was: t.was, type: t.type, months: t.months, img: photo(t.photo) }))} /></section></>;
}
