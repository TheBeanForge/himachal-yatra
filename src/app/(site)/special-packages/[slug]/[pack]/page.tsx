import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { MarkList, StayCards, Timeline } from '@/components/pack-details';
import { PackHero } from '@/components/pack-hero';
import { PackBadge } from '@/components/pack-look';
import { JsonLd } from '@/components/parts';
import { Button } from '@/components/ui/button';
import { getSpecials } from '@/lib/content';
import { lines, photo, rs } from '@/lib/format';
import { gone } from '@/lib/gone';
import { forPack, points } from '@/lib/packs';
import { crumbs, meta } from '@/lib/seo';

type P = { params: Promise<{ slug: string; pack: string }> };

const find = async (params: P['params']) => {
  const { slug, pack } = await params;
  const t = (await getSpecials()).find(x => x.slug === slug);
  const on = t?.packs.find(p => p.key === pack);
  return t && on ? { t, on } : null;
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const hit = await find(params);
  if (!hit) return {};
  const { t, on } = hit;
  return meta({
    path: `/special-packages/${t.slug}/${on.key}`,
    title: `${t.name}, ${on.name}`,
    description: `${t.name} in Himachal, ${on.name} at ${rs(on.price)} per person. ${points(on.text).join(', ')}. See the itinerary, stay, inclusions and what to carry.`,
    image: photo(t.photo),
  });
}

/** One chosen package: only its own price and details, then the booking form. */
export default async function PackPage({ params }: P) {
  const hit = await find(params);
  if (!hit) {
    const { slug, pack } = await params;
    return gone(`/special-packages/${slug}/${pack}`);
  }
  const { t, on } = hit;
  const mine = (text: string) => forPack(lines(text), on, t.packs);
  const pairs = (rows: string[][]) =>
    rows.flatMap(([title, text]) => forPack([title], on, t.packs).map(name => [name, text]));
  const itinerary = pairs(t.itinerary);
  const stay = pairs(t.stay);
  const [yes, no, packing, info] = [t.included, t.notIncluded, t.packing, t.info].map(mine);
  const parts = (
    [
      ['itinerary', 'Itinerary', itinerary.length],
      ['stay', 'Stay & travel', stay.length],
      ['inclusions', 'Inclusions', yes.length + no.length],
      ['carry', 'Things to carry', packing.length],
      ['info', 'Important info', info.length],
    ] as const
  ).filter(x => x[2]);
  const block = 'scroll-mt-30 md:scroll-mt-36 lg:scroll-mt-40';
  const title = 'mb-3 text-2xl md:mb-4 lg:text-3xl';
  return (
    <>
      <JsonLd
        data={crumbs([
          ['Special Packages', '/special-packages'],
          [`${t.name}, ${on.name}`, `/special-packages/${t.slug}/${on.key}`],
        ])}
      />
      <section className="page-sec !mt-2 md:!mt-5">
        <Link
          href={`/special-packages#${t.slug}`}
          className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-sky no-underline"
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          Change package
        </Link>
      </section>
      <div className="mx-auto mt-1 grid max-w-7xl grid-cols-1 items-start gap-x-8 gap-y-4 md:mt-2 lg:grid-cols-[1fr_340px] lg:gap-y-6 lg:px-4">
        <div className="@container mx-4 overflow-hidden rounded-2xl text-[#14202b] shadow-lg sm:rounded-3xl lg:mx-0">
          <PackHero t={t} badge={on.name} />
        </div>
        <aside className="px-4 lg:sticky lg:top-26 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:px-0">
          <div className="flex flex-wrap items-center justify-between gap-3 card p-4 lg:flex-col lg:items-stretch lg:p-6">
            <div>
              <PackBadge name={on.name} className="mb-2 gap-1.5 rounded-md px-2.5 py-1 text-sm md:text-base" />
              <p className="leading-tight">
                <b className="text-3xl text-sky md:text-4xl">{rs(on.price)}</b>{' '}
                <span className="text-sm text-muted-foreground">per person</span>
              </p>
              <ul className="m-0 mt-1.5 grid list-none gap-1 p-0 text-sm md:text-base">
                {points(on.text).map(x => (
                  <li key={x} className="flex items-start gap-1.5">
                    <CheckIcon className="mt-1 size-3.5 shrink-0 text-primary" strokeWidth={4} aria-hidden />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <Button asChild size="lg" className="flex-1 no-underline lg:flex-none">
              <a href={`/book?special=${t.slug}&pack=${on.key}`}>
                Book Today
                <ArrowRightIcon className="max-sm:hidden" />
              </a>
            </Button>
          </div>
        </aside>
        <div className="min-w-0">
          {parts.length > 0 && (
            <nav
              aria-label="On this page"
              className="sticky top-13 z-20 border-y border-border bg-white md:top-16 lg:top-20 lg:rounded-xl lg:border"
            >
              <ul className="no-bar flex gap-1 overflow-x-auto px-2 lg:justify-between lg:px-3">
                {parts.map(([id, name]) => (
                  <li key={id} className="shrink-0">
                    <a
                      href={`#${id}`}
                      className="flex min-h-12 items-center px-2.5 text-md font-semibold whitespace-nowrap no-underline hover:text-primary md:text-base"
                    >
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="mt-5 flex flex-col gap-8 px-4 md:mt-8 md:gap-10 lg:px-0">
            {itinerary.length > 0 && (
              <section id="itinerary" className={block}>
                <h2 className={title}>Itinerary</h2>
                <Timeline stops={itinerary} />
              </section>
            )}
            {stay.length > 0 && (
              <section id="stay" className={block}>
                <h2 className={title}>Stay &amp; travel</h2>
                <StayCards list={stay} />
              </section>
            )}
            {yes.length + no.length > 0 && (
              <section id="inclusions" className={block}>
                <h2 className={title}>Inclusions and exclusions</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5">
                  {yes.length > 0 && <MarkList kind="yes" title="Included" list={yes} />}
                  {no.length > 0 && <MarkList kind="no" title="Not included" list={no} />}
                </div>
              </section>
            )}
            {packing.length > 0 && (
              <section id="carry" className={block}>
                <h2 className={title}>Things to carry</h2>
                <MarkList kind="yes" list={packing} wide />
              </section>
            )}
            {info.length > 0 && (
              <section id="info" className={block}>
                <h2 className={title}>Important information</h2>
                <MarkList kind="info" list={info} />
              </section>
            )}
            <p>
              Plans change. Read our{' '}
              <Link href="/cancellation" className="font-semibold text-sky">
                cancellation policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
