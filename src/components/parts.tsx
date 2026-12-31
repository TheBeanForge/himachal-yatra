import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { ArrowRightIcon, FileTextIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { photo, rs } from '@/lib/format';
import type { Pair, Special, Trip } from '@/lib/content';

export const JsonLd = ({ data }: { data: object | null }) => data ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} /> : null;

export function Crumbs({ list }: { list: [string, string?][] }) {
  return <nav className="mb-1 flex flex-wrap gap-x-1.5 text-sm md:mb-2 md:text-md text-muted-foreground" aria-label="You are here"><Link href="/" className="-my-2 py-2">Home</Link>{list.map(([n, h]) => <Fragment key={n}><span aria-hidden>/</span>{h ? <Link href={h} className="-my-2 py-2">{n}</Link> : <span aria-current="page">{n}</span>}</Fragment>)}</nav>;
}
/** The top of every page: words first on a plain background, so they are always easy to read. */
export function Hero({ img, alt = '', title, text, crumbs, children }: { img?: string; alt?: string; title: string; text?: ReactNode; crumbs?: [string, string?][]; children?: ReactNode }) {
  return <section className="border-b border-border bg-muted"><div className={`mx-auto grid max-w-7xl grid-cols-1 items-center gap-4 px-4 py-4 md:py-6 lg:gap-10 lg:py-10 ${img ? 'lg:grid-cols-2' : ''}`}>
    <div>{crumbs && <Crumbs list={crumbs} />}<h1 className="text-3xl leading-tight font-bold tracking-tight text-balance lg:text-5xl">{title}</h1>{text && <div className="mt-1.5 max-w-[60ch] md:mt-3 text-lg">{text}</div>}{children && <div className="mt-5">{children}</div>}</div>
    {img && <div className="relative h-40 overflow-hidden rounded-xl sm:h-72 lg:h-80"><Image src={img} alt={alt} fill sizes="(max-width:1024px) 94vw, 600px" quality={70} preload className="object-cover" /></div>}</div></section>;
}
export const Head = ({ title, href, more }: { title: string; href?: string; more?: string }) => <div className="mb-3 flex flex-wrap items-baseline md:mb-5 justify-between gap-x-6 gap-y-1 lg:mb-7"><h2 className="text-2xl lg:text-4xl">{title}</h2>{href && <Link href={href} className="text-md font-semibold text-sky">{more}</Link>}</div>;
/** A centred title with a line on each side, used above the packages. */
export const LineTitle = ({ children }: { children: ReactNode }) => <div className="mb-3 flex items-center gap-3 lg:mb-8 lg:gap-6"><span className="h-px flex-1 bg-input" /><h2 className="text-center text-2xl lg:text-4xl">{children}</h2><span className="h-px flex-1 bg-input" /></div>;
export const TripGrid = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{children}</div>;
/** One tour package. The photo and name open the trip, Trip Highlights opens the day plan as a PDF. */
export function TripCard({ t, query = '' }: { t: Trip; query?: string }) {
  const page = `/trips/${t.slug}${query.replace('&', '?')}`, plan = t.itinerary.length > 0;
  const box = 'mx-2 flex flex-col justify-center rounded-lg bg-secondary px-1.5 py-1.5 text-center no-underline sm:mx-4 sm:px-3 sm:py-3';
  const inside = <><span className="flex items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap text-sky sm:text-md">{plan && <FileTextIcon className="size-3.5 shrink-0 sm:size-4" />}Trip Highlights</span><span className="mt-0.5 block text-xs leading-[1.55] font-medium text-balance text-primary sm:text-base">{t.places.join('\u00a0• ')}</span></>;
  // The three rows are shared with the card beside it, so names, highlights and prices line up.
  return <article className="row-span-3 grid grid-rows-subgrid gap-0 overflow-hidden rounded-xl border border-border bg-white shadow-sm sm:rounded-2xl"><Link href={page} className="flex flex-col no-underline"><div className="relative aspect-3/2 bg-muted sm:aspect-4/3"><Image src={photo(t.photo)} alt="" fill sizes="(max-width:1024px) 46vw, 300px" quality={70} className="object-cover" />
    {t.days > 0 && <span className="absolute top-1.5 left-1.5 rounded-full bg-sky px-2 py-0.5 text-xs leading-snug font-semibold whitespace-nowrap text-white sm:top-3 sm:left-3 sm:px-3.5 sm:py-1 sm:text-md">{t.days} {t.days === 1 ? 'Day' : 'Days'} | {t.nights} {t.nights === 1 ? 'Night' : 'Nights'}</span>}</div>
    <h3 className="flex grow items-center justify-center px-1.5 py-1.5 text-center text-sm leading-tight text-balance sm:py-3 sm:text-xl">{t.name}</h3></Link>
    {plan ? <a href={`/trips/${t.slug}/plan`} target="_blank" rel="noopener" className={box} aria-label={`Trip highlights of ${t.name}. Opens the day plan as a PDF`}>{inside}</a> : <Link href={page} className={box}>{inside}</Link>}
    <div className="flex flex-col justify-end px-2 pt-1.5 pb-2 text-center sm:px-4 sm:pt-3 sm:pb-4">{t.perPerson > 0 && <><p className="flex flex-wrap items-baseline justify-center gap-x-1.5 leading-tight sm:gap-x-4">{t.was > t.perPerson && <><span className="sr-only">Old price</span><s className="text-xs whitespace-nowrap text-muted-foreground sm:text-lg">{rs(t.was)}</s><span className="sr-only">Price now</span></>}<b className="text-base whitespace-nowrap sm:text-2xl">{rs(t.perPerson)}</b></p><p className="text-xs text-muted-foreground sm:text-sm">per person</p></>}
      <Button asChild className="mt-1.5 h-10 w-full gap-1.5 md:h-12 rounded-full px-2 text-sm no-underline sm:mt-2.5 sm:text-lg"><Link href={`/book?trip=${t.slug}${query}`} aria-label={`Book ${t.name} today`}>Book Today<ArrowRightIcon className="size-4 sm:size-5" /></Link></Button></div></article>;
}
/** A special package. It has no page or price of its own, so the whole card leads to the request form. */
export function SpecialCard({ t }: { t: Special }) {
  const book = `/book?special=${t.slug}`;
  return <article className="row-span-3 grid grid-rows-subgrid gap-0 overflow-hidden rounded-xl border border-border bg-white shadow-sm sm:rounded-2xl"><Link href={book} tabIndex={-1} className="flex flex-col no-underline"><div className="relative aspect-3/2 bg-muted sm:aspect-4/3"><Image src={photo(t.photo)} alt="" fill sizes="(max-width:1024px) 46vw, 400px" quality={70} className="object-cover" /></div>
    <h3 className="flex grow items-center justify-center px-1.5 py-1.5 text-center text-sm leading-tight text-balance sm:py-3 sm:text-xl">{t.name}</h3></Link>
    <div className="mx-2 flex flex-col justify-center rounded-lg bg-secondary px-1.5 py-1.5 text-center text-xs leading-[1.55] font-medium text-primary sm:mx-4 sm:px-3 sm:py-3 sm:text-base"><p className="text-balance">{t.places.join('\u00a0• ')}</p>{t.more && <p className="font-semibold text-balance text-sky">{t.more}</p>}</div>
    <div className="flex flex-col justify-end px-2 pt-1.5 pb-2 sm:px-4 sm:pt-3 sm:pb-4"><Button asChild className="h-10 w-full gap-1.5 rounded-full px-2 text-sm no-underline sm:text-lg md:h-12"><Link href={book} aria-label={`Book ${t.name} today`}>Book Today<ArrowRightIcon className="size-4 sm:size-5" /></Link></Button></div></article>;
}
/** Moves between the two kinds of package. */
export const PackageTabs = ({ on }: { on: 'trips' | 'special' }) => <nav aria-label="Kinds of package" className="mx-auto mb-3 grid max-w-2xl grid-cols-2 gap-1 rounded-xl bg-muted p-1 md:mb-5">{([['trips', '/trips', 'Signature Packages'], ['special', '/special-packages', 'Special Packages']] as const).map(([k, h, t]) => <Link key={k} href={h} aria-current={on === k ? 'page' : undefined} className="flex min-h-11 items-center justify-center rounded-lg px-1 text-center text-md leading-tight font-semibold no-underline aria-[current=page]:bg-sky aria-[current=page]:text-white">{t}</Link>)}</nav>;
export const Faqs = ({ list, title = 'Common questions' }: { list: Pair[]; title?: string }) => list.length ? <div><h2 style={{ marginBottom: 18 }}>{title}</h2>{list.map(([q, a]) => <details className="day" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div> : null;

const inline = (s: string): ReactNode[] => s.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g).map((p, i) => {
  const l = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
  if (l) return l[2].startsWith('/') ? <Link key={i} href={l[2]}>{l[1]}</Link> : /^(https?:|mailto:|tel:)/.test(l[2]) ? <a key={i} href={l[2]} rel="noopener">{l[1]}</a> : l[1];
  return p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p;
});
/** Turns the simple text written in the admin into headings, lists and links. Never runs HTML. */
export function Prose({ text }: { text: string }) {
  return <div className="prose">{text.replace(/\r/g, '').split(/\n{2,}/).filter(b => b.trim()).map((b, i) => {
    if (b.startsWith('## ')) return <h2 key={i}>{inline(b.slice(3))}</h2>;
    const ls = b.split('\n');
    if (ls.every(l => l.startsWith('- '))) return <ul key={i}>{ls.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
    return <p key={i}>{ls.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l)}</Fragment>)}</p>;
  })}</div>;
}
export const Stars = ({ n }: { n: number }) => <span className="stars" role="img" aria-label={`${n} out of 5`}>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>;
