'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { nice } from '@/lib/format';
type V = { date: string; days: string; people: number; type: string; sort: string };
/** Results change as soon as something is picked. Without JavaScript it is a normal form with a button. */
export function TripFilters({ v, min, count, kinds }: { v: V; kinds: [string, string][]; min: string; count: number }) {
  const router = useRouter(), form = useRef<HTMLFormElement>(null), [busy, start] = useTransition(), [open, setOpen] = useState(false);
  const go = () => { const f = new FormData(form.current!), q = new URLSearchParams(); for (const [k, x] of f) if (x && !(k === 'people' && x === '4')) q.set(k, String(x)); start(() => router.replace(`/trips${q.size ? `?${q}` : ''}`, { scroll: false })); };
  return <form ref={form} className="filters" onChange={go} onSubmit={e => { e.preventDefault(); go(); setOpen(false); }}>
    <fieldset className="chips slide-x"><legend className="sr">Kind of trip</legend>{[['', 'All trips'], ...kinds].map(([k, t]) => <label className="pickchip" key={k}><input type="radio" name="type" value={k} defaultChecked={v.type === k} /><span>{t}</span></label>)}</fieldset>
    <button type="button" className="more" aria-expanded={open} onClick={() => setOpen(!open)}><span>{nice(v.date).replace(/ \d{4}$/, '')}, {v.people} {v.people === 1 ? 'traveller' : 'travellers'}</span><b>{open ? 'Close' : 'Change'}</b></button>
    <div className={`fields${open ? ' open' : ''}`}><label className="f">Leaving<input type="date" name="date" defaultValue={v.date} min={min} /></label><label className="f">Travellers<select name="people" defaultValue={v.people}>{Array.from({ length: 17 }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label><label className="f">Days<select name="days" defaultValue={v.days}><option value="">Any length</option><option value="3">3 days</option><option value="4-5">4 to 5 days</option><option value="6-9">6 to 9 days</option></select></label><label className="f">Sort by<select name="sort" defaultValue={v.sort}><option value="">Our order</option><option value="price">Lowest price</option><option value="days">Fewest days</option></select></label><noscript><button className="btn">Show trips</button></noscript></div>
    <p className="found" role="status" data-busy={busy || undefined}><b>{count} {count === 1 ? 'trip' : 'trips'}</b></p></form>;
}
