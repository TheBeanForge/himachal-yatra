import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { ArrowRightIcon, FileTextIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { photo, rs } from '@/lib/format';
import type { Pair, Trip } from '@/lib/content';

export const JsonLd = ({ data }: { data: object | null }) =>
  data ? (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  ) : null;

/** The top of every page: words first on a plain background, so they are always easy to read. */
export function Hero({ img, alt = '', title, text }: { img?: string; alt?: string; title: string; text?: ReactNode }) {
  return (
    <section>
      <div
        className={`mx-auto grid max-w-7xl grid-cols-1 items-center gap-4 px-4 pt-4 pb-2 md:pt-6 lg:gap-10 lg:pt-8 ${img ? 'lg:grid-cols-2' : ''}`}
      >
        <div>
          <h1>{title}</h1>
          {text && <div className="mt-1.5 max-w-[56ch] text-lg text-muted-foreground md:mt-3">{text}</div>}
        </div>
        {img && (
          <div className="relative h-44 overflow-hidden rounded-2xl sm:h-72 lg:h-80">
            <Image
              src={img}
              alt={alt}
              fill
              sizes="(max-width:1024px) 94vw, 600px"
              quality={70}
              preload
              className="object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}

/** The title of a part of a page, with one short line that helps people choose. */
export const SectionHead = ({ title, text }: { title: string; text?: string }) => (
  <div className="mb-3 md:mb-5 lg:mb-6">
    <h2>{title}</h2>
    {text && <p className="mt-1 max-w-[64ch] text-md text-muted-foreground md:text-base">{text}</p>}
  </div>
);

export const TripGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{children}</div>
);

/** One tour package. The photo and name open the trip, Trip Highlights opens the day plan as a PDF. */
export function TripCard({ t, query = '' }: { t: Trip; query?: string }) {
  const page = `/trips/${t.slug}${query.replace('&', '?')}`;
  const plan = t.itinerary.length > 0;
  const box = 'group/plan mx-2.5 no-underline sm:mx-3.5';
  const inside = (
    <>
      <span
        className={`flex items-center gap-1 text-xs font-semibold whitespace-nowrap sm:text-sm ${plan ? 'text-sky group-hover/plan:underline' : 'text-foreground'}`}
      >
        {plan && <FileTextIcon className="size-3.5 shrink-0 sm:size-4" aria-hidden />}Trip Highlights
      </span>
      <span className="mt-0.5 block text-xs leading-normal text-muted-foreground sm:text-sm">
        {t.places.join('\u00a0• ')}
      </span>
    </>
  );
  // The three rows are shared with the card beside it, so names, highlights and prices line up.
  return (
    <article className="pop row-span-3 grid grid-rows-subgrid card gap-0 overflow-hidden">
      <Link href={page} className="flex flex-col no-underline">
        <div className="relative aspect-3/2 bg-muted sm:aspect-16/10">
          <Image
            src={photo(t.photo)}
            alt=""
            fill
            sizes="(max-width:1024px) 46vw, 300px"
            quality={70}
            className="object-cover"
          />
          {t.days > 0 && (
            <span className="absolute bottom-2 left-2 rounded-md bg-white px-2 py-0.5 text-xs leading-snug font-semibold whitespace-nowrap text-navy sm:bottom-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-sm">
              {t.days} {t.days === 1 ? 'Day' : 'Days'} | {t.nights} {t.nights === 1 ? 'Night' : 'Nights'}
            </span>
          )}
        </div>
        <h3 className="px-2.5 pt-2.5 pb-1.5 text-md leading-tight sm:px-3.5 sm:pt-3.5 sm:pb-2 sm:text-lg">{t.name}</h3>
      </Link>
      {plan ? (
        <a
          href={`/trips/${t.slug}/plan`}
          target="_blank"
          rel="noopener"
          className={box}
          aria-label={`Trip highlights of ${t.name}. Opens the day plan as a PDF`}
        >
          {inside}
        </a>
      ) : (
        <Link href={page} className={box}>
          {inside}
        </Link>
      )}
      <div className="flex flex-col justify-end gap-2 p-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-3.5 sm:py-3 lg:max-xl:flex-col lg:max-xl:items-stretch lg:max-xl:justify-end">
        {t.sedan > 0 && (
          <p className="flex flex-wrap items-baseline gap-x-1.5 px-0.5 leading-tight sm:flex-col sm:px-0 lg:max-xl:flex-row">
            {t.was > t.sedan && (
              <>
                <span className="sr-only">Old price</span>
                <s className="text-xs whitespace-nowrap text-muted-foreground sm:text-sm">{rs(t.was)}</s>
                <span className="sr-only">Price now</span>
              </>
            )}
            <b className="text-base whitespace-nowrap sm:text-xl sm:leading-tight">{rs(t.sedan)}</b>{' '}
            <span className="text-xs whitespace-nowrap text-muted-foreground">per sedan</span>
          </p>
        )}
        <Button
          asChild
          className="h-11 gap-1 px-2 text-sm no-underline sm:ml-auto lg:max-xl:ml-0 sm:h-11 sm:px-4 md:h-11"
        >
          <Link href={`/book?trip=${t.slug}${query}`} aria-label={`Book ${t.name} today`}>
            Book Today
            <ArrowRightIcon className="size-4" />
          </Link>
        </Button>
      </div>
    </article>
  );
}

/** Moves between the two kinds of package. */
export const PackageTabs = ({ on }: { on: 'trips' | 'special' }) => (
  <nav aria-label="Kinds of package" className="grid grid-cols-2 border-b border-border md:flex md:gap-8">
    {(
      [
        ['trips', '/trips', 'Signature Packages'],
        ['special', '/special-packages', 'Special Packages'],
      ] as const
    ).map(([k, h, t]) => (
      <Link
        key={k}
        href={h}
        aria-current={on === k ? 'page' : undefined}
        className="-mb-px flex min-h-11 items-center justify-center border-b-2 border-transparent text-center text-md leading-tight font-semibold text-muted-foreground no-underline hover:text-primary max-[359px]:text-xs md:min-h-12 md:text-lg aria-[current=page]:border-primary aria-[current=page]:text-primary"
      >
        {t}
      </Link>
    ))}
  </nav>
);

export const Faqs = ({ list, title = 'Common questions' }: { list: Pair[]; title?: string }) =>
  list.length ? (
    <div>
      <h2 className="mb-3 md:mb-4">{title}</h2>
      {list.map(([q, a]) => (
        <details className="day" key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  ) : null;

const inline = (s: string): ReactNode[] =>
  s.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g).map((p, i) => {
    const l = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (l)
      return l[2].startsWith('/') ? (
        <Link key={i} href={l[2]}>
          {l[1]}
        </Link>
      ) : /^(https?:|mailto:|tel:)/.test(l[2]) ? (
        <a key={i} href={l[2]} rel="noopener">
          {l[1]}
        </a>
      ) : (
        l[1]
      );
    return p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p;
  });

/** Turns the simple text written in the admin into headings, lists and links. Never runs HTML. */
export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      {text
        .replace(/\r/g, '')
        .split(/\n{2,}/)
        .filter(b => b.trim())
        .map((b, i) => {
          if (b.startsWith('## ')) return <h2 key={i}>{inline(b.slice(3))}</h2>;
          const ls = b.split('\n');
          if (ls.every(l => l.startsWith('- ')))
            return (
              <ul key={i}>
                {ls.map((l, j) => (
                  <li key={j}>{inline(l.slice(2))}</li>
                ))}
              </ul>
            );
          return (
            <p key={i}>
              {ls.map((l, j) => (
                <Fragment key={j}>
                  {j > 0 && <br />}
                  {inline(l)}
                </Fragment>
              ))}
            </p>
          );
        })}
    </div>
  );
}

export const Stars = ({ n }: { n: number }) => (
  <span className="stars" role="img" aria-label={`${n} out of 5`}>
    {'★'.repeat(n)}
    {'☆'.repeat(5 - n)}
  </span>
);
