import type { Metadata } from 'next';
import Link from 'next/link';
import { gone } from '@/lib/gone';
import { Faqs, Hero, JsonLd, TripCard, TripGrid } from '@/components/parts';
import { TripQuote } from '@/components/request-form';
import { getCities, getGallery, getRules, getTrips } from '@/lib/content';
import { count, lines, monthRange, photo, rs, today, travelDate } from '@/lib/format';
import { FileTextIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { abs, crumbs, faqLd, meta, SITE } from '@/lib/seo';

type P = { params: Promise<{ slug: string }> };

const find = async (p: P['params']) => {
  const { slug } = await p;
  return (await getTrips()).find(t => t.slug === slug);
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = await find(params);
  if (!t) return {};
  return meta({
    path: `/trips/${t.slug}`,
    title: t.seoTitle || `${t.name} Tour Package${t.days ? `, ${t.days} Days` : ''}`,
    description:
      t.seoDescription ||
      `${t.name} tour package${t.days ? ` for ${t.days} days` : ''}${t.sedan ? ` from ${rs(t.sedan)} per sedan` : ''}, with private cab, driver and stay. ${t.summary || t.places.join(', ')}`,
    image: photo(t.photo),
  });
}

export default async function TripPage({
  params,
  searchParams,
}: P & { searchParams: Promise<Record<string, string | undefined>> }) {
  const t = await find(params);
  if (!t) return gone(`/trips/${(await params).slug}`);
  const [rules, all, cities, gallery] = await Promise.all([getRules(), getTrips(), getCities(), getGallery(t.dest)]);
  const now = today();
  const q = await searchParams;
  const heights = t.itinerary.map(d => Number(d[2]) || 0);
  const top = Math.max(...heights, 1);
  const more = all
    .filter(x => x.id !== t.id)
    .sort(
      (a, b) =>
        Number(b.dest === t.dest) - Number(a.dest === t.dest) || Number(b.type === t.type) - Number(a.type === t.type),
    )
    .slice(0, 4);
  const trail: [string, string][] = [
    ['Tour Packages', '/trips'],
    [t.name, `/trips/${t.slug}`],
  ];
  return (
    <>
      <JsonLd data={crumbs(trail)} />
      <JsonLd data={faqLd(t.faqs)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          '@id': abs(`/trips/${t.slug}#trip`),
          name: `${t.name} tour package${t.days ? `, ${t.days} days` : ''}`,
          description: t.summary || t.seoDescription || t.places.join(', '),
          url: abs(`/trips/${t.slug}`),
          image: abs(photo(t.photo)),
          touristType: ['Families', 'Couples', 'Friends'],
          provider: {
            '@id': SITE + '/#travelagency',
            '@type': 'TravelAgency',
            name: 'Himachal Safar',
            url: SITE + '/',
          },
          itinerary: {
            '@type': 'ItemList',
            numberOfItems: t.itinerary.length,
            itemListElement: t.itinerary.map((d, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: `Day ${i + 1}: ${d[0]}`,
              description: d[1],
            })),
          },
          ...(t.sedan > 0 && {
            offers: {
              '@type': 'Offer',
              url: abs(`/trips/${t.slug}`),
              price: t.sedan,
              priceCurrency: 'INR',
              availability: 'https://schema.org/InStock',
              description: 'Price for one sedan for the whole trip, up to 4 travellers.',
            },
          }),
        }}
      />
      <Hero
        img={photo(t.photo)}
        alt={`${t.name}, Himachal`}
        title={`${t.name} tour package`}
        text={
          <>
            {t.days > 0 && `${t.days} days, ${t.nights} nights. `}
            {t.summary || t.places.join(' • ')}
          </>
        }
      />
      <section className="page-sec grid grid-cols-1 items-start gap-7 !mt-4 lg:!mt-16 lg:gap-10 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-7 lg:gap-12">
          <dl className="facts">
            {t.days > 0 && (
              <div>
                <dt>Length</dt>
                <dd>
                  {t.days} days, {t.nights} nights
                </dd>
              </div>
            )}
            {t.pickup && (
              <div>
                <dt>Pickup</dt>
                <dd>{t.pickup}</dd>
              </div>
            )}
            <div>
              <dt>Cab</dt>
              <dd>{t.minSeats >= 7 ? 'SUV or bigger' : 'Private, any size'}</dd>
            </div>
            <div>
              <dt>Runs</dt>
              <dd>{monthRange(t.months)}</dd>
            </div>
            {top > 1 && (
              <div>
                <dt>Highest point</dt>
                <dd>{top.toLocaleString('en-IN')} m</dd>
              </div>
            )}
          </dl>
          {t.itinerary.length > 0 && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2>Day by day</h2>
                <Button asChild variant="secondary" className="px-3.5 text-md no-underline">
                  <a href={`/trips/${t.slug}/plan`} target="_blank" rel="noopener">
                    <FileTextIcon />
                    Day plan PDF
                  </a>
                </Button>
              </div>
              {t.itinerary.map((d, i) => (
                <details className="day" key={i} open={i === 0}>
                  <summary>
                    <span>Day {i + 1}</span>
                    <span>{d[0]}</span>
                  </summary>
                  {d[1] && <p>{d[1]}</p>}
                </details>
              ))}
            </div>
          )}
          <div className="cols-auto wide" style={{ ['--min' as string]: '210px' }}>
            {[
              ['Included', lines(t.included)] as const,
              ['Not included', lines(t.notIncluded)] as const,
              ['Pack this', lines(t.packing)] as const,
            ].map(
              ([title, list]) =>
                list.length > 0 && (
                  <div key={title}>
                    <h2 style={{ fontSize: 'calc(24px * var(--fit))', marginBottom: 6 }}>{title}</h2>
                    <ul className="ticks">
                      {list.map(x => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ),
            )}
          </div>
          <div>
            <h2 style={{ marginBottom: 12 }}>When to go and where we pick you up</h2>
            <p className="lead">
              {t.months.length
                ? `The road is usually open from ${monthRange(t.months)}.`
                : 'This trip runs all year, with the route adjusted for snow and rain.'}{' '}
              {t.pickup
                ? `The price is for pickup from ${t.pickup.replace(' to ', ' and drop at ')}. Ask us if you want to start somewhere else.`
                : `We pick you up from ${cities
                    .slice(0, 6)
                    .map(c => c.name)
                    .join(', ')} and more.`}
            </p>
          </div>
          {gallery.length > 0 && (
            <div>
              <h2 style={{ marginBottom: 14 }}>Photos</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {gallery.map(g => (
                  <div key={g.id} className="relative aspect-4/3 overflow-hidden rounded-2xl bg-muted">
                    <Image
                      src={photo(g.photo)}
                      alt={g.caption || `${t.name} photo`}
                      fill
                      sizes="(max-width:640px) 46vw, 260px"
                      quality={70}
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
          <p>
            Plans change. Read our{' '}
            <Link href="/cancellation" className="font-semibold text-sky">
              cancellation policy
            </Link>
            .
          </p>
          <Faqs list={t.faqs} title="Asked about this trip" />
        </div>
        <aside className="order-first lg:order-none">
          <TripQuote
            city={cities.some(c => c.id === Number(q.from)) ? q.from! : ''}
            people={count(q.people, 50, 4)}
            trip={{
              name: t.name,
              slug: t.slug,
              sedan: t.sedan,
              was: t.was,
              days: t.days,
              minSeats: t.minSeats,
              months: t.months,
            }}
            rules={rules}
            min={now}
            start={travelDate(q.date, now)}
          />
        </aside>
      </section>
      <section className="page-sec">
        <h2 className="mb-4 text-2xl lg:text-4xl">You may also like</h2>
        <TripGrid>
          {more.map(x => (
            <TripCard key={x.id} t={x} />
          ))}
        </TripGrid>
      </section>
    </>
  );
}
