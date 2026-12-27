import { BookForm } from '@/components/forms';
import { Hero } from '@/components/parts';
import { getCities, getRules, getSettings, getTrips } from '@/lib/content';
import { addDays, isDate, today } from '@/lib/format';
import { pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/book');
export default async function Book({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, [trips, rules, cities, s] = await Promise.all([getTrips(), getRules(), getCities(), getSettings()]), now = today();
  const cabOnly = !q.trip && !!(q.cab || q.days), trip = trips.find(t => t.slug === q.trip)?.slug ?? (cabOnly ? '' : trips[0]?.slug ?? '');
  return <><Hero title="Plan your trip" text="One page, no payment. We check the road and your dates, then reply on WhatsApp." /><section className="sec"><BookForm ads={process.env.TRACKING === 'on' ? s.ads_conversion || '' : ''} rules={rules} cities={cities} min={now} trips={trips.map(t => ({ slug: t.slug, name: t.name, days: t.days, perPerson: t.perPerson, was: t.was, minSeats: t.minSeats, months: t.months }))} first={{ trip, date: q.date && isDate(q.date) && q.date >= now ? q.date : addDays(now, 14), people: Math.max(1, Math.min(50, Number(q.people) || 4)), cab: Number(q.cab) || null, days: Math.max(1, Math.min(30, Number(q.days) || 3)) }} /></section></>;
}
