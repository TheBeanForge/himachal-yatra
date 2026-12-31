import { Hero, JsonLd } from '@/components/parts';
import { CabForm } from '@/components/request-form';
import { cabPlaces, getSettings, getVehicles } from '@/lib/content';
import { today } from '@/lib/format';
import { abs, crumbs, pageMeta, SITE } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/cabs');
type Q = { from?: string; to?: string };
export default async function Cabs({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams, [cabs, places, s] = await Promise.all([getVehicles(), cabPlaces(), getSettings()]), known = (v?: string) => places.find(p => p.toLowerCase() === v?.toLowerCase()) ?? '';
  return <><JsonLd data={crumbs([['One Way & Round Trip', '/cabs']])} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Taxi service', name: 'Private cab with driver in Himachal Pradesh', url: abs('/cabs'), provider: { '@type': 'TravelAgency', '@id': SITE + '/#travelagency', name: 'Himachal Safar' }, areaServed: { '@type': 'State', name: 'Himachal Pradesh' } }} />
    <Hero title="One way and round trip cabs" text="Your own cab with a local driver. Send the route and we share the fare on WhatsApp." crumbs={[['One Way & Round Trip']]} />
    <section className="page-sec !mt-4 md:!mt-8"><div className="mx-auto max-w-2xl rounded-xl border border-border p-3.5 sm:p-6"><CabForm key={`${q.from}-${q.to}`} places={places} cabs={cabs} min={today()} ads={process.env.TRACKING === 'on' ? s.ads_conversion || '' : ''} from={known(q.from)} to={known(q.to)} /></div></section></>;
}
