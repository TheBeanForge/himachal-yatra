'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Price } from './price';
import { MONTHS, monthRange, rs } from '@/lib/format';
import { quote, type Cab, type Quote, type Rules } from '@/lib/quote';

const NAV = [['/trips', 'Trips'], ['/tours', 'Tour types'], ['/destinations', 'Destinations'], ['/cabs', 'Cabs'], ['/roads', 'Roads'], ['/guides', 'Guides'], ['/stories', 'Stories'], ['/about', 'About us']];
export function Header() {
  const path = usePathname(), menu = useRef<HTMLDetailsElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => { if (menu.current) menu.current.open = false; }, [path]);
  // Scrolling up brings the menu back, so nobody has to go to the top for it.
  useEffect(() => { let last = scrollY; const on = () => { const y = scrollY; if (Math.abs(y - last) < 6) return; setStuck(y > 420 && y < last); last = y; }; addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on); }, []);
  useEffect(() => { const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && menu.current?.open) { menu.current.open = false; menu.current.querySelector('summary')?.focus(); } }; addEventListener('keydown', esc); return () => removeEventListener('keydown', esc); }, []);
  const link = ([h, t]: string[]) => <Link key={h} href={h} aria-current={path === h || path.startsWith(h + '/') ? 'page' : undefined}>{t}</Link>;
  return <header className={stuck ? "header stuck" : "header"}><Link href="/" className="brand"><Image src="/brand/mark-96.png" alt="" width={36} height={36} />Himachal Safar</Link>
    <nav className="links" aria-label="Main">{NAV.map(link)}</nav><Link href="/book" className="btn">Plan my trip</Link>
    <details className="menu" ref={menu}><summary><span className="when-shut">Menu</span><span className="when-open">Close</span></summary><nav aria-label="Menu">{[...NAV, ['/find-my-trip', 'Find my trip'], ['/contact', 'Contact']].map(link)}<Link href="/book" className="btn big">Plan my trip</Link></nav></details></header>;
}

export type Slide = { key: string; name: string; text: string; img: string; altitude: number | null; price: number; was: number };
export function HomeHero({ title, slides, children }: { title: string; slides: Slide[]; children?: React.ReactNode }) {
  const [at, setAt] = useState(0), [seen, setSeen] = useState(false), n = slides.length, go = (i: number) => { setSeen(true); setAt((i + n) % n); };
  const s = slides[at], ahead = slides.length > 1 ? [1, 2, 3].slice(0, n - 1).map(k => (at + k) % n) : [];
  const from = useRef(0);
  return <section className="hero home" onTouchStart={e => { from.current = (e.target as HTMLElement).closest('.rail,.search,.cards') ? 0 : e.touches[0].clientX; }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - from.current; if (from.current && Math.abs(d) > 50) go(at + (d < 0 ? 1 : -1)); }}>
    {slides.map((x, i) => (i === 0 || seen) && <Image key={x.key} src={x.img} alt={i === at ? `${x.name}, Himachal Pradesh` : ''} fill sizes="100vw" quality={70} preload={i === 0} fetchPriority={i === 0 ? 'high' : 'auto'} className={`bg slide${i === at ? ' on' : ''}`} />)}
    <div className="stage">
      <nav className="rail" aria-label="Places by height">{slides.map((x, i) => <button key={x.key} type="button" aria-pressed={i === at} onClick={() => go(i)}>{x.altitude ? `${x.altitude.toLocaleString('en-IN')} m` : ''}<br />{x.name}</button>)}</nav>
      <div className="say"><h1>{title}</h1>{s && <div aria-live="polite"><div className="big-name">{s.name}</div><p>{s.text}{s.price > 0 && <> Private trips from <b><Price now={s.price} was={s.was} /></b> per person.</>}</p></div>}
        <div className="wrap" style={{ marginTop: 24 }}>{s && <Link className="btn big" href={`/destinations/${s.key}`}>Explore {s.name}</Link>}<button type="button" className="arrow" aria-label="Previous place" onClick={() => go(at - 1)}>←</button><button type="button" className="arrow" aria-label="Next place" onClick={() => go(at + 1)}>→</button></div></div>
      <div className="cards">{ahead.map(i => <button type="button" className="pcard" key={slides[i].key} onClick={() => go(i)}><Image src={slides[i].img} alt="" fill sizes="225px" quality={70} /><span><b>{slides[i].name}</b>{slides[i].price > 0 && <>from <Price now={slides[i].price} was={slides[i].was} /></>}</span></button>)}</div>
    </div>{children}</section>;
}

export function Stepper({ n, set, max = 17, what = 'traveller' }: { n: number; set: (n: number) => void; max?: number; what?: string }) {
  return <div className="step"><button type="button" aria-label={`One ${what} fewer`} onClick={() => set(Math.max(1, n - 1))}>−</button><b aria-live="polite">{n}</b><button type="button" aria-label={`One more ${what}`} onClick={() => set(Math.min(max, n + 1))}>+</button></div>;
}
export function Sums({ q, was = 0 }: { q: Quote; was?: number }) {
  return <div className="sums">{q.tripCost > 0 && <div className="row"><span>Trip for {q.people}</span><b><Price now={q.tripCost} was={was * q.people} /></b></div>}
    {q.cab && <div className="row"><span>{q.cab.name}, {q.days} {q.days === 1 ? 'day' : 'days'}</span><b>{rs(q.cabCost)}</b></div>}
    {q.seasonCost > 0 && <div className="row"><span>{q.seasonName}, {q.seasonPct}%</span><b>{rs(q.seasonCost)}</b></div>}
    {q.taxes.map(t => <div className="row" key={t.name}><span>{t.name}</span><b>{rs(t.amount)}</b></div>)}
    <div className="row tot"><b>Total</b><b>{rs(q.total)}</b></div></div>;
}
export const CabSelect = ({ cabs, q, need, set }: { cabs: Cab[]; q: Quote; need: number; set: (id: number) => void }) => cabs.length ? <label className="f">Cab<select name="cab" value={q.cab?.id ?? ''} onChange={e => set(Number(e.target.value))}>{!q.cab && <option value="">We will suggest cabs for your group</option>}{cabs.filter(c => c.seats >= need).map(c => <option key={c.id} value={c.id}>{c.name}, up to {c.seats}</option>)}</select></label> : null;

export function TripQuote({ trip, rules, start, min }: { trip: { slug: string; perPerson: number; was: number; days: number; minSeats: number; months: number[] }; rules: Rules; start: string; min: string }) {
  const [n, setN] = useState(4), [date, setDate] = useState(start), [cab, setCab] = useState<number | null>(null);
  const q = quote(rules, { perPerson: trip.perPerson, days: trip.days, people: n, date, cabId: cab, minSeats: trip.minSeats });
  const shut = trip.months.length > 0 && !trip.months.includes(Number(date.slice(5, 7)));
  const href = `/book?trip=${trip.slug}&date=${date}&people=${n}${q.cab ? `&cab=${q.cab.id}` : ''}`;
  return <><div className="bar"><a href="#price"><b>{rs(q.total)}</b><span>for {n}, change</span></a><Link className="btn" href={href}>Book this trip</Link></div><div className="quote sticky" id="price"><span className="big"><b><Price now={trip.perPerson} was={trip.was} /></b></span> per person
    <div className="paper"><label className="f">Leaving on<input type="date" value={date} min={min} onChange={e => e.target.value && setDate(e.target.value)} /></label>
      <div className="f">Travellers<Stepper n={n} set={setN} /></div><CabSelect cabs={rules.cabs} q={q} need={Math.max(n, trip.minSeats)} set={setCab} />
      {shut && <p className="warn">This road is usually open {monthRange(trip.months)}. Ask us for a winter route instead.</p>}
      <Sums q={q} was={trip.was} /><Link className="btn" href={href}>Book this trip</Link>
      <p style={{ fontSize: 15, textAlign: 'center' }}>No payment now. Pay {rs(q.advance)} after we confirm.</p></div>
    <p style={{ marginTop: 16 }}>Full refund with 20 or more days’ notice. <Link href="/cancellation">See all refund rules</Link></p></div></>;
}
export function CabQuote({ rules, start }: { rules: Rules; start: string }) {
  const [days, setDays] = useState(3), [id, setId] = useState(rules.cabs[0]?.id ?? 0);
  const q = quote(rules, { perPerson: 0, days, people: 1, date: start, cabId: id });
  return <div className="grid wide mid"><div className="stack" style={{ maxWidth: 380 }}><h2>Price a cab</h2><label className="f">Cab<select style={{ color: 'var(--ink)' }} value={id} onChange={e => setId(Number(e.target.value))}>{rules.cabs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><div className="f">Days<Stepper n={days} set={setDays} max={30} what="day" /></div></div>
    <div><div className="big-name" style={{ fontSize: 'clamp(50px,7vw,92px)' }}>{rs(q.total)}</div><p className="lead" style={{ margin: '6px 0 20px' }}>for {days} {days === 1 ? 'day' : 'days'}, with driver and tax</p><Link className="btn white" href={`/book?cab=${id}&days=${days}`}>Ask for this cab</Link></div></div>;
}
const Chips = ({ list, at, set }: { list: string[]; at: number; set: (i: number) => void }) => <div className={list.length === 12 ? 'chips months' : 'chips'}>{list.map((x, i) => <button type="button" key={x} className="chip" aria-pressed={i === at} onClick={() => set(i)}>{x}</button>)}</div>;

export function Finder({ trips, month }: { trips: { slug: string; name: string; days: number; price: number; was: number; type: string; months: number[]; img: string }[]; month: number }) {
  const [mood, setMood] = useState(0), [len, setLen] = useState(1), [mon, setMon] = useState(month - 1);
  const type = ['classic', 'weekend', 'adventure', 'highroad'][mood], fits = (d: number) => (len === 0 ? d < 5 : len === 1 ? d > 3 && d < 7 : d > 6);
  const open = trips.filter(t => !t.months.length || t.months.includes(mon + 1)), exact = open.filter(t => t.type === type && fits(t.days));
  const found = (exact.length ? exact : open.filter(t => t.type === type || fits(t.days))).slice(0, 4), hidden = trips.filter(t => !open.includes(t)).map(t => t.name);
  return <div className="split"><div className="main stack" style={{ gap: 26, flexBasis: 380 }}><div className="stack" style={{ gap: 10 }}><h2 style={{ fontSize: 21 }}>I want</h2><Chips list={['The famous places', 'A short break', 'Treks and camps', 'Big empty roads']} at={mood} set={setMood} /></div><div className="stack" style={{ gap: 10 }}><h2 style={{ fontSize: 21 }}>I have</h2><Chips list={['3 to 4 days', '4 to 6 days', 'A week or more']} at={len} set={setLen} /></div><div className="stack" style={{ gap: 10 }}><h2 style={{ fontSize: 21 }}>I am travelling in</h2><Chips list={MONTHS} at={mon} set={setMon} /></div></div>
    {found.length > 0 && <div className="bar"><a href="#fits"><b>{found.length} {found.length === 1 ? 'trip' : 'trips'}</b><span>{exact.length ? 'fit you' : 'come close'}</span></a><a className="btn" href="#fits">See them</a></div>}
    <div className="main" id="fits" style={{ flexBasis: 420 }} aria-live="polite"><h2 style={{ marginBottom: 18 }}>{exact.length ? 'These fit you' : found.length ? 'The closest we have' : 'Nothing fits yet. Try another month.'}</h2><div className="stack">{found.map(t => <Link key={t.slug} href={`/trips/${t.slug}`} className="road" style={{ display: 'flex', gap: 18, alignItems: 'center', padding: 12, textDecoration: 'none' }}><span className="pic" style={{ flex: '0 0 36%', height: 140 }}><Image src={t.img} alt="" fill sizes="220px" quality={70} /></span><span><b style={{ fontSize: 22, lineHeight: 1.2, display: 'block' }}>{t.name}</b>{t.days} days<br /><b><Price now={t.price} was={t.was} /></b> per person</span></Link>)}</div>
      {hidden.length > 0 && <p style={{ marginTop: 18 }}>Not shown: {hidden.join(' and ')}. Snow usually closes those roads in this month.</p>}</div></div>;
}
export function RoadBoard({ roads, month }: { roads: { name: string; place: string; altitude: number | null; months: number[]; note: string; today: string }[]; month: number }) {
  const [mon, setMon] = useState(month - 1);
  return <><Chips list={MONTHS} at={mon} set={setMon} /><div className="grid" style={{ marginTop: 22, ['--min' as string]: '320px', gap: 14 }} aria-live="polite">{roads.map(r => { const usual = r.months.includes(mon + 1), now = mon === month - 1 && r.today !== 'unknown', open = now ? r.today === 'open' : usual; return <div key={r.name} className={open ? 'road open' : 'road'}><small>{now ? (open ? 'Open today' : 'Closed today') : open ? 'Usually open' : 'Usually closed'}</small><h2>{r.name}</h2><p>{r.place}{r.altitude ? `, ${r.altitude.toLocaleString('en-IN')} m` : ''}<br />{r.note}</p></div>; })}</div></>;
}
export function Converted({ ads }: { ads: string }) {
  useEffect(() => { const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag; if (g) { if (ads) g('event', 'conversion', { send_to: ads }); g('event', 'generate_lead'); } }, [ads]);
  return null;
}
