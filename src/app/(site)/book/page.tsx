import { Hero } from '@/components/parts';
import { RequestForm } from '@/components/request-form';
import { getCities, getRules, getSettings, getSpecials, getTrips } from '@/lib/content';
import { addDays, isDate, today } from '@/lib/format';
import { pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/book');
export default async function Book({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, [trips, rules, cities, s, specials] = await Promise.all([getTrips(), getRules(), getCities(), getSettings(), getSpecials()]), now = today();
  const trip = trips.find(t => t.slug === q.trip), special = trip ? undefined : specials.find(t => t.slug === q.special), num = (v: string | undefined, max: number, or: number) => Math.max(1, Math.min(max, Math.floor(Number(v)) || or));
  return <><Hero title="Send your request" text="Fill this in once. We reply on WhatsApp." crumbs={[['Send a request']]} /><section className="page-sec !mt-5"><RequestForm key={trip?.slug ?? special?.slug} specials={specials.map(t => ({ slug: t.slug, name: t.name }))} ads={process.env.TRACKING === 'on' ? s.ads_conversion || '' : ''} rules={rules} cities={cities} min={now} trips={trips.map(t => ({ slug: t.slug, name: t.name, days: t.days, perPerson: t.perPerson, was: t.was, minSeats: t.minSeats, months: t.months }))}
    first={{ trip: trip?.slug ?? (special ? `special:${special.slug}` : ''), date: q.date && isDate(q.date) && q.date >= now ? q.date : addDays(now, 14), people: num(q.people, 50, special?.people ?? 4), days: num(q.days, 30, 3), city: String((cities.find(c => c.id === Number(q.from)) ?? cities.find(c => c.name === 'Delhi') ?? cities[0])?.id ?? 'other') }} /></section></>;
}
