import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { Price } from './price';
import { photo, rs } from '@/lib/format';
import type { Pair, Trip } from '@/lib/content';

export const JsonLd = ({ data }: { data: object | null }) => data ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} /> : null;

export function Crumbs({ list }: { list: [string, string?][] }) {
  return <nav className="crumbs" aria-label="You are here"><Link href="/">Home</Link>{list.map(([n, h]) => <Fragment key={n}><span aria-hidden>/</span>{h ? <Link href={h}>{n}</Link> : <span aria-current="page">{n}</span>}</Fragment>)}</nav>;
}
export function Hero({ img, alt = '', title, text, crumbs, height, children }: { img?: string; alt?: string; title: string; text?: ReactNode; crumbs?: [string, string?][]; height?: number; children?: ReactNode }) {
  return <section className={img ? 'hero' : 'hero plain'} style={height ? { ['--h' as string]: `${height}px` } : undefined}>
    {img && <Image className="bg" src={img} alt={alt} fill sizes="100vw" quality={70} preload fetchPriority="high" />}
    <div className="in"><div className="say">{crumbs && <Crumbs list={crumbs} />}<h1>{title}</h1>{text && <p>{text}</p>}</div>{children}</div>
  </section>;
}
export function TripCard({ t, total, people }: { t: Trip; total?: number; people?: number }) {
  return <Link href={`/trips/${t.slug}`} className="trip">
    <div className="ph"><Image src={photo(t.photo)} alt={`${t.name} trip`} fill sizes="(max-width:600px) 92vw, (max-width:1100px) 45vw, 300px" quality={70} /><span className="tag">{t.days} days{t.months.length ? ', seasonal' : ''}</span></div>
    <h3>{t.name}</h3><span className="mute">{t.places.join(', ')}</span>
    <span className="price"><b><Price now={t.perPerson} was={t.was} /></b> per person{total ? <><br /><span className="mute">{rs(total)} for {people} with cab and tax</span></> : null}</span>
  </Link>;
}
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
