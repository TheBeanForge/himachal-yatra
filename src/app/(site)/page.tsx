import { ArrowRightIcon, CarFrontIcon, LuggageIcon, MapPinIcon, TrophyIcon, UsersRoundIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { JsonLd, LineTitle, SpecialCard, Stars, TripCard, TripGrid, TripRow } from '@/components/parts';
import { Button } from '@/components/ui/button';
import { getCircles, getGallery, getReviews, getSettings, getSpecials, getTrips } from '@/lib/content';
import { photo } from '@/lib/format';
import { REGISTERED } from '@/lib/registered';
import { agencyLd, pageMeta, SITE, BRAND } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/');

/** The numbers come from the admin settings. An empty one is hidden. */
const STATS = [
  [UsersRoundIcon, 'stat_guests', 'Guest journeys'],
  [CarFrontIcon, 'stat_vehicles', 'Partner vehicles'],
  [MapPinIcon, 'stat_places', 'Himachal tour destinations'],
  [TrophyIcon, 'stat_experts', 'Travel experts'],
] as const;

/** The two things people come for. */
const CHOICES = [
  ['/trips', LuggageIcon, 'Tour', 'Package', 'bg-primary text-primary hover:bg-(--brand-d)'],
  ['/cabs', CarFrontIcon, 'One Way &', 'Round Trip', 'bg-sky text-sky hover:bg-sky-dark'],
] as const;

export default async function Home() {
  const [trips, specials, reviews, circles, papers, s] = await Promise.all([
    getTrips(),
    getSpecials(),
    getReviews(),
    getCircles(),
    getGallery('certificates'),
    getSettings(),
  ]);
  const shown = reviews.slice(0, 3);
  const proof = REGISTERED.flatMap(({ test, short, logo }) =>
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
      {/* The heading sits in the sky, above the people. A soft shade only behind the words keeps them easy to read. */}
      <section className="relative isolate flex h-[max(200px,56.3vw)] flex-col overflow-hidden bg-primary text-white lg:h-[592px]">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/assets/photos/friends-taxi.webp"
            alt="Friends beside a white taxi, looking at snowy mountains"
            fill
            sizes="100vw"
            quality={75}
            preload
            fetchPriority="high"
            className="object-cover object-[80%_50%] brightness-110 lg:object-[50%_62%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(#0b1f3f80,#0b1f3f4d_30%,#0b1f3f00_46%),linear-gradient(0deg,#0b1f3fb3,#0b1f3f66_14%,#0b1f3f00_26%)] sm:bg-[radial-gradient(58%_62%_at_0%_0%,#0b1f3fa6,#0b1f3f66_50%,#0b1f3f00),radial-gradient(58%_60%_at_0%_100%,#0b1f3fcc,#0b1f3f80_50%,#0b1f3f00)] lg:bg-[radial-gradient(58%_62%_at_0%_0%,#0b1f3fa6,#0b1f3f66_50%,#0b1f3f00),radial-gradient(36%_50%_at_0%_100%,#0b1f3fcc,#0b1f3f80_50%,#0b1f3f00)]" />
        </div>
        <div className="mx-auto w-full max-w-7xl px-4 pt-2 sm:pt-5 lg:pt-6 [text-shadow:0_1px_3px_#0b1f3fcc,0_2px_12px_#0b1f3f99]">
          <h1 className="text-[20px] leading-tight font-bold tracking-tight sm:text-3xl lg:text-[40px] xl:text-[44px] 2xl:text-5xl">
            Your trusted travel company <br />
            in <span className="text-glow">Himachal</span>
          </h1>
          <p className="text-[11px] font-medium min-[360px]:text-xs sm:mt-1 sm:text-lg">
            Tour packages and private cabs with a local driver.
          </p>
        </div>
        {proof.length > 0 && (
          <ul className="mx-auto mt-auto flex w-full max-w-7xl items-center gap-3 px-4 pb-1.5 [text-shadow:0_1px_3px_#0b1f3fcc,0_2px_12px_#0b1f3f99] sm:flex-col sm:items-start sm:pb-5">
            {proof.map(p => (
              <li key={p.logo} className="min-w-0">
                <Link
                  href="/certificates"
                  className="-my-2 flex items-center gap-2 py-2 no-underline hover:text-white md:gap-4"
                >
                  <Image
                    src={`/assets/icons/${p.logo}.webp`}
                    alt=""
                    width={320}
                    height={200}
                    sizes="(max-width:768px) 72px, 96px"
                    quality={75}
                    className="h-[26px] w-[42px] shrink-0 rounded-sm sm:h-[45px] sm:w-18 sm:rounded-md md:h-[60px] md:w-24 md:rounded-lg"
                  />
                  <span className="text-[11px] leading-tight font-semibold sm:text-xs sm:leading-snug md:text-lg">
                    {p.short} <br />
                    registered
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <nav
        aria-label="What are you looking for?"
        className="page-sec !mt-4 grid grid-cols-2 lg:!max-w-[58rem] gap-3 md:!mt-6 md:gap-5"
      >
        {CHOICES.map(([href, Icon, first, second, color]) => (
          <Link
            key={href}
            href={href}
            className={`pop flex items-center gap-2 rounded-xl p-2 no-underline shadow-md min-[375px]:gap-2.5 md:gap-3.5 md:p-3 md:pr-4 ${color}`}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white min-[375px]:size-10 md:size-11">
              <Icon className="size-5.5 md:size-6.5" strokeWidth={2} aria-hidden />
            </span>
            <span className="text-[13px] leading-tight font-semibold text-white min-[375px]:text-sm md:text-lg">
              <span className="block whitespace-nowrap md:inline">{first}</span>{' '}
              <span className="block whitespace-nowrap md:inline">{second}</span>
            </span>
            <ArrowRightIcon
              className="ml-auto hidden size-4 shrink-0 text-white min-[375px]:block md:size-5"
              strokeWidth={2.5}
              aria-hidden
            />
          </Link>
        ))}
      </nav>
      <nav aria-label="Places" className="page-sec !mt-4 !px-0 md:!mt-6">
        <ul className="no-bar flex snap-x scroll-px-4 gap-5 overflow-x-auto -my-2 px-4 py-3 md:-my-3 md:gap-4 md:py-4 lg:justify-between lg:gap-2">
          {circles.map(p => (
            <li key={p.key} className="shrink-0 snap-start">
              <Link
                href={`/trips?place=${encodeURIComponent(p.name)}`}
                className="group flex w-15 flex-col items-center gap-1.5 text-center text-[11px] leading-tight font-semibold whitespace-nowrap no-underline md:w-21 md:gap-2 md:text-xs"
              >
                <span className="pop relative block size-14 overflow-hidden rounded-full border-2 border-white bg-muted ring-2 ring-primary group-hover:ring-sky md:size-20">
                  <Image
                    src={photo(p.photo)}
                    alt=""
                    fill
                    sizes="(max-width:768px) 56px, 80px"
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
      <section className="page-sec !mt-7 md:!mt-10">
        <LineTitle>
          Explore <span className="text-orange">Our Packages</span>
        </LineTitle>
        <TripGrid>
          {trips.slice(0, 8).map(t => (
            <TripCard key={t.id} t={t} />
          ))}
        </TripGrid>
        <p className="mt-4 text-center md:mt-6">
          <Button asChild variant="sky" size="lg" className="w-full no-underline sm:w-auto">
            <Link href="/trips">See all {trips.length} packages</Link>
          </Button>
        </p>
      </section>
      {specials.length > 0 && (
        <section className="page-sec">
          <LineTitle>
            Our <span className="text-orange">Special Packages</span>
          </LineTitle>
          <TripRow label="Special packages">
            {specials.map(t => (
              <SpecialCard key={t.id} t={t} />
            ))}
          </TripRow>
          <p className="mt-4 text-center md:mt-6">
            <Button asChild variant="sky" size="lg" className="w-full no-underline sm:w-auto">
              <Link href="/special-packages">See all {specials.length} special packages</Link>
            </Button>
          </p>
        </section>
      )}
      {stats.length > 0 && (
        <section data-band aria-labelledby="numbers" className="mt-7 bg-secondary lg:mt-16">
          <div className="mx-auto max-w-7xl px-4 py-6 lg:py-14">
            <h2 id="numbers" className="text-center text-2xl text-balance lg:text-4xl">
              Your trusted travel partner in <span className="text-orange">Himachal</span>
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5 lg:mt-9">
              {stats.map(([Icon, k, label]) => (
                <div key={k} className="pop flex flex-col items-center card px-2 py-3.5 text-center md:py-7">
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
