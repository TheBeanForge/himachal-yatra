import { JsonLd } from '@/components/parts';
import { CabForm } from '@/components/request-form';
import { cabPlaces, getTracking, getVehicles } from '@/lib/content';
import { today } from '@/lib/format';
import { abs, crumbs, pageMeta, SITE } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/cabs');
type Q = { from?: string; to?: string };

export default async function Cabs({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const [cabs, places, { ads }] = await Promise.all([getVehicles(), cabPlaces(), getTracking()]);
  const known = (v: unknown) => places.find(p => p.toLowerCase() === String(v).toLowerCase()) ?? '';
  return (
    <>
      <JsonLd data={crumbs([['One Way & Round Trip', '/cabs']])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          serviceType: 'Taxi service',
          name: 'Private cab with driver in Himachal Pradesh',
          url: abs('/cabs'),
          provider: { '@type': 'TravelAgency', '@id': SITE + '/#travelagency', name: 'Himachal Safar' },
          areaServed: { '@type': 'State', name: 'Himachal Pradesh' },
        }}
      />
      <h1 className="sr-only">One way and round trip cabs</h1>
      <section className="page-sec !mt-4 md:!mt-8">
        <div className="mx-auto max-w-2xl rounded-xl border border-border p-3.5 sm:p-6">
          <CabForm
            key={`${q.from}-${q.to}`}
            places={places}
            cabs={cabs}
            min={today()}
            ads={ads}
            from={known(q.from)}
            to={known(q.to)}
          />
        </div>
      </section>
    </>
  );
}
