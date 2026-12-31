import { CarFrontIcon, MapPinIcon, TrophyIcon, UsersRoundIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { JsonLd, LineTitle, Stars, TripCard, TripGrid } from '@/components/parts';
import { Button } from '@/components/ui/button';
import { getCircles, getGallery, getReviews, getSettings, getTrips } from '@/lib/content';
import { photo } from '@/lib/format';
import { agencyLd, pageMeta, SITE, BRAND } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/');

/** The numbers come from the admin settings. An empty one is hidden. */
const STATS = [
  [UsersRoundIcon, 'stat_guests', 'Guest journeys'],
  [CarFrontIcon, 'stat_vehicles', 'Partner vehicles'],
  [MapPinIcon, 'stat_places', 'Himachal tour destinations'],
  [TrophyIcon, 'stat_experts', 'Travel experts'],
] as const;

/** Shown only while the matching certificate is on the Certificates page. */
const REGISTERED = [
  [/tourism/i, 'Himachal Tourism', 'logo-himachal-tourism'],
  [/udyam|msme/i, 'MSME', 'logo-msme'],
] as const;

export default async function Home() {
  const [trips, reviews, circles, papers, s] = await Promise.all([
    getTrips(),
    getReviews(),
    getCircles(),
    getGallery('certificates'),
    getSettings(),
  ]);
  const shown = reviews.slice(0, 3);
  const proof = REGISTERED.flatMap(([test, short, logo]) =>
    papers.some(p => test.test(p.caption)) ? [{ short, logo }] : [],
  );
  const stats = STATS.filter(([, k]) => s[k]?.trim());
  return (
    <>
      <JsonLd data={await agencyLd(shown)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': SITE + '/#website',
          name: BRAND,
          alternateName: 'himachalsafar',
          url: SITE + '/',
          inLanguage: 'en-IN',
          publisher: { '@id': SITE + '/#travelagency' },
        }}
      />
      {/* The tint keeps white text readable even over snow. Keep it at 68% or more behind the words. */}
      <section className="relative isolate overflow-hidden bg-[#0d2f5c]">
        <Image
          src="/photos/ridge.webp"
          alt=""
          fill
          sizes="100vw"
          quality={70}
          preload
          fetchPriority="high"
          className="-z-10 object-cover object-[35%_45%] sm:object-[35%_30%] lg:object-[50%_62%]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(#0d2f5cbf,#0d2f5cad_60%,#0d2f5cd9)] lg:bg-[linear-gradient(#0d2f5c00_60%,#0d2f5cd9_88%),linear-gradient(90deg,#0d2f5cbf,#0d2f5cb3_50%,#0d2f5c1a)]" />
        <div className="mx-auto flex min-h-36 max-w-7xl flex-col justify-start px-4 pt-5 text-white sm:min-h-96 sm:pt-12 lg:min-h-[480px] lg:justify-center lg:py-14">
          <h1 className="max-w-3xl text-[21px] leading-tight font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl xl:text-6xl">
            Your trusted travel company in <span className="text-[#b9f4cc]">Himachal</span>
          </h1>
          <p className="mt-1 text-sm text-balance sm:text-lg lg:mt-4 lg:text-xl">
            Tour packages and private cabs with a local driver.
          </p>
        </div>
        {proof.length > 0 && (
          <ul className="mx-auto flex max-w-7xl items-center gap-3 px-4 pb-4 text-white md:gap-12 md:pb-8">
            {proof.map(p => (
              <li key={p.logo} className="flex-1 md:flex-none">
                <Link href="/certificates" className="flex items-center gap-2.5 no-underline hover:text-white md:gap-4">
                  <Image
                    src={`/photos/${p.logo}.webp`}
                    alt=""
                    width={320}
                    height={200}
                    sizes="(max-width:768px) 72px, 128px"
                    quality={75}
                    className="h-[45px] w-18 shrink-0 rounded-md md:h-20 md:w-32 md:rounded-lg"
                  />
                  <span className="text-xs leading-snug font-semibold md:text-lg">
                    {p.short}
                    <br />
                    registered
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <nav aria-label="Places" className="page-sec !mt-4 !px-0 md:!mt-8">
        <ul className="no-bar flex snap-x scroll-px-4 gap-3 overflow-x-auto -my-2 px-4 py-3 md:-my-3 md:gap-7 md:py-4 lg:justify-between lg:gap-4">
          {circles.map(p => (
            <li key={p.key} className="shrink-0 snap-start">
              <Link
                href={`/trips?place=${encodeURIComponent(p.name)}`}
                className="group flex w-18 flex-col items-center gap-1.5 text-center text-xs leading-tight font-semibold whitespace-nowrap no-underline md:w-28 md:gap-2.5 md:text-base"
              >
                <span className="pop relative block size-18 overflow-hidden rounded-full border-2 border-white bg-muted ring-2 ring-primary group-hover:ring-sky md:size-28">
                  <Image
                    src={photo(p.photo)}
                    alt=""
                    fill
                    sizes="(max-width:768px) 72px, 112px"
                    quality={75}
                    className="object-cover"
                  />
                </span>
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section className="page-sec">
        <LineTitle>
          Explore <span className="text-primary">Our Packages</span>
        </LineTitle>
        <div className="max-md:[&_article:nth-child(n+7)]:hidden">
          <TripGrid>
            {trips.slice(0, 8).map(t => (
              <TripCard key={t.id} t={t} />
            ))}
          </TripGrid>
        </div>
        <p className="mt-4 text-center md:mt-6">
          <Button asChild variant="sky" size="lg" className="w-full no-underline sm:w-auto">
            <Link href="/trips">See all {trips.length} packages</Link>
          </Button>
        </p>
      </section>
      {stats.length > 0 && (
        <section data-band aria-labelledby="numbers" className="mt-7 bg-secondary lg:mt-16">
          <div className="mx-auto max-w-7xl px-4 py-6 lg:py-14">
            <h2 id="numbers" className="text-center text-2xl text-balance lg:text-4xl">
              Your trusted travel partner in <span className="text-primary">Himachal</span>
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5 lg:mt-9">
              {stats.map(([Icon, k, label]) => (
                <div
                  key={k}
                  className="pop flex flex-col items-center rounded-xl border border-border bg-white px-2 shadow-sm py-3.5 text-center md:py-7"
                >
                  <Icon className="size-6 text-primary md:size-9" strokeWidth={1.7} aria-hidden />
                  <dt className="order-last text-sm leading-snug font-medium text-balance md:text-base">{label}</dt>
                  <dd className="m-0 mt-1 text-[26px] leading-tight font-bold text-sky md:mt-2 md:text-5xl">{s[k]}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}
      {shown.length > 0 && (
        <section className="page-sec">
          <h2 className="mb-3 text-2xl md:mb-5 lg:mb-7 lg:text-4xl">What our guests say</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {shown.map(r => (
              <figure className="review" key={r.id}>
                <Stars n={r.rating} />
                <blockquote>{r.text}</blockquote>
                <figcaption>
                  <b>{r.name}</b>
                  {r.city && `, ${r.city}`}
                  <br />
                  {r.route}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
