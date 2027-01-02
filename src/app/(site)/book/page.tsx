import { RequestForm } from '@/components/request-form';
import { getCities, getRules, getSpecials, getTracking, getTrips } from '@/lib/content';
import { count, today, travelDate } from '@/lib/format';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/book');

export default async function Book({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const [trips, rules, cities, { ads }, specials] = await Promise.all([
    getTrips(),
    getRules(),
    getCities(),
    getTracking(),
    getSpecials(),
  ]);
  const now = today();
  const trip = trips.find(t => t.slug === q.trip);
  const special = trip ? undefined : specials.find(t => t.slug === q.special);
  return (
    <>
      <section className="page-sec !mt-4 md:!mt-8">
        <h1 className="mb-3 md:mb-5">Send your request</h1>
        <RequestForm
          key={trip?.slug ?? special?.slug}
          specials={specials.map(t => ({ slug: t.slug, name: t.name, packs: t.packs }))}
          ads={ads}
          rules={rules}
          cities={cities}
          min={now}
          trips={trips.map(t => ({
            slug: t.slug,
            name: t.name,
            days: t.days,
            sedan: t.sedan,
            was: t.was,
            minSeats: t.minSeats,
            months: t.months,
          }))}
          first={{
            trip: trip?.slug ?? (special ? `special:${special.slug}` : ''),
            date: travelDate(q.date, now),
            people: count(q.people, 50, special?.people ?? 4),
            days: count(q.days, 30, 3),
            pack: q.pack ?? '',
            city: String(
              (
                cities.find(c => c.id === Number(q.from)) ??
                cities.find(c => !!trip?.pickup && trip.pickup.startsWith(c.name)) ??
                cities.find(c => c.name === 'Delhi') ??
                cities[0]
              )?.id ?? 'other',
            ),
          }}
        />
      </section>
    </>
  );
}
