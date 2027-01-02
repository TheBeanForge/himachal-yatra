import Link from 'next/link';
import { PlaceSearch } from '@/components/filters';
import { JsonLd, PackageTabs, TripCard, TripGrid } from '@/components/parts';
import { getCities, getDestinations, getTrips, visits } from '@/lib/content';
import { count, isDate, today } from '@/lib/format';
import { abs, crumbs, pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/trips');
type Q = { date?: string; people?: string; place?: string; from?: string };
const plain = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, '');

export default async function Trips({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const [trips, dests, cities] = await Promise.all([getTrips(), getDestinations(), getCities()]);
  const now = today();
  const people = count(q.people, 50, 4);
  const date = typeof q.date === 'string' && isDate(q.date) && q.date >= now ? q.date : '';
  const from = cities.find(c => c.id === Number(q.from));
  // A place can come from the home page as a key, or be typed here.
  const typed = String(q.place ?? '')
    .trim()
    .slice(0, 60);
  const dest = dests.find(d => d[0] === typed || plain(d[1]) === plain(typed));
  const place = dest?.[1] ?? typed;
  const want = plain(place);
  const list = trips.filter(
    t => !want || (!!dest && visits(t, dest[0], dest[1])) || plain(`${t.name} ${t.places.join(' ')}`).includes(want),
  );
  const names = [...new Set([...dests.map(d => d[1]), ...trips.flatMap(t => t.places)])].sort();
  // What was picked on the home page is carried into the request form.
  const keep: [string, string][] = [
    ...(from ? [['from', String(from.id)] as [string, string]] : []),
    ...(date ? [['date', date] as [string, string]] : []),
    ...(q.people ? [['people', String(people)] as [string, string]] : []),
  ];
  const query = keep.map(([k, v]) => `&${k}=${v}`).join('');
  return (
    <>
      <JsonLd data={crumbs([['Tour Packages', '/trips']])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: list.map((t, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: abs(`/trips/${t.slug}`),
            name: `${t.name} tour package`,
          })),
        }}
      />
      <section className="page-sec !mt-4 md:!mt-8">
        <h1 className="mb-1 md:mb-3">Himachal tour packages</h1>
        <PlaceSearch key={place} place={place} places={names} keep={keep} count={list.length}>
          <PackageTabs on="trips" />
        </PlaceSearch>
        {list.length ? (
          <TripGrid>
            {list.map(t => (
              <TripCard key={t.id} t={t} query={query} />
            ))}
          </TripGrid>
        ) : (
          <p className="text-lg">
            No package goes there yet.{' '}
            <Link href="/trips" className="font-semibold text-sky">
              See all packages
            </Link>{' '}
            or{' '}
            <Link href="/book?days=4" className="font-semibold text-sky">
              ask for your own plan
            </Link>
            .
          </p>
        )}
      </section>
    </>
  );
}
