'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { askQuestion, sendRequest, sendStory, subscribe, type FormState } from '@/app/(site)/actions';
import { addDays, monthRange, nice, rs } from '@/lib/format';
import { quote, type Rules } from '@/lib/quote';
import { CabSelect, Converted, Stepper, Sums } from './site';
const Trap = () => <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>;
const none: FormState = {};
type T = { slug: string; name: string; days: number; perPerson: number; was: number; minSeats: number; months: number[] };
export function BookForm({ trips, rules, cities, first, min, ads, tours, tour }: { tours: [string, string][]; tour: string; trips: T[]; rules: Rules; cities: { id: number; name: string }[]; first: { trip: string; date: string; people: number; cab: number | null; days: number }; min: string; ads: string }) {
  const [state, act, busy] = useActionState(sendRequest, none);
  const [kind, setKind] = useState(tour), [slug, setSlug] = useState(first.trip), [date, setDate] = useState(first.date), [n, setN] = useState(first.people), [cab, setCab] = useState(first.cab), [d, setD] = useState(first.days), [city, setCity] = useState(String(cities[0]?.id ?? 'other'));
  const [v, setV] = useState({ name: '', mobile: '', note: '', otherCity: '' }), bind = (k: keyof typeof v) => ({ name: k, value: v[k], onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }) });
  const t = trips.find(x => x.slug === slug), days = t?.days ?? d, q = quote(rules, { perPerson: t?.perPerson ?? 0, days, people: n, date, cabId: cab, minSeats: t?.minSeats ?? 0 });
  const shut = !!t?.months.length && !t.months.includes(Number(date.slice(5, 7)));
  const err = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.done) scrollTo({ top: 0 }); else if (state.error) { err.current?.focus({ preventScroll: true }); err.current?.scrollIntoView({ block: 'center' }); } }, [state]);
  if (state.done) return <div className="stack" style={{ maxWidth: 680 }} role="status"><Converted ads={ads} /><h2>{state.done.title}</h2><p className="lead">We reply on WhatsApp between 9am and 9pm.</p><ol className="lead" style={{ paddingLeft: 22, display: 'grid', gap: 8 }}><li>We check the road, cab and stays.</li><li>We send your confirmed price. The estimate is {state.done.total}.</li><li>You pay the advance, about {state.done.advance}, only if you are happy.</li></ol>{state.done.whatsapp && <a className="btn big" style={{ justifySelf: 'start' }} href={state.done.whatsapp} target="_blank" rel="noopener">Continue on WhatsApp</a>}</div>;
  return <form action={act} className="split"><Trap /><div className="main stack" style={{ gap: 20 }}>{state.error && <p className="err" role="alert" tabIndex={-1} ref={err}>{state.error}</p>}
    <h2 className="part">Your trip</h2><div className="grid" style={{ ['--min' as string]: '230px', gap: 18 }}><label className="f">Trip<select name="trip" value={slug} onChange={e => setSlug(e.target.value)}><option value="">My own plan</option>{trips.map(x => <option key={x.slug} value={x.slug}>{x.name}, {x.days} days</option>)}</select></label>
      {tours.length > 0 && <label className="f">Who is travelling<select name="tour" value={kind} onChange={e => setKind(e.target.value)}><option value="">Choose if you like</option>{tours.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select></label>}
      <label className="f">Pickup city<select name="city" value={city} onChange={e => setCity(e.target.value)}>{cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}<option value="other">Another city</option></select></label>
      {city === 'other' && <label className="f">Your city<input maxLength={120} required {...bind('otherCity')} /></label>}
      <label className="f">Leaving on<input type="date" name="date" required value={date} min={min} onChange={e => setDate(e.target.value || date)} /></label>
      <div className="f">Travellers<input type="hidden" name="people" value={n} /><Stepper n={n} set={setN} max={50} /></div>
      {!t && <div className="f">Days<input type="hidden" name="days" value={d} /><Stepper n={d} set={setD} max={30} what="day" /></div>}
      <CabSelect cabs={rules.cabs} q={q} need={Math.max(n, t?.minSeats ?? 0)} set={setCab} />
      </div>{shut && t && <p className="warn">This road is usually open {monthRange(t.months)}. Send it anyway and we will suggest a winter route.</p>}
    <h2 className="part">Your details</h2><div className="grid" style={{ ['--min' as string]: '230px', gap: 18 }}><label className="f">Your name<input required minLength={2} maxLength={100} autoComplete="name" {...bind('name')} /></label>
      <label className="f">WhatsApp number<input required type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit number" {...bind('mobile')} /></label></div>
    <label className="f">Anything we should know? <span className="hint">Optional</span><textarea rows={3} maxLength={1000} placeholder="Children, elders, hotel preference, places to add" {...bind('note')} /></label>
    <div className="wrap"><button className="btn big wide-only" disabled={busy}>{busy ? 'Sending' : 'Send my request'}</button><span className="hint">No payment now. We use your number only for this trip.</span></div></div>
    <div className="bar"><a href="#sum"><b>{rs(q.total)}</b><span>for {n}{q.cab ? ', see details' : ', cabs extra'}</span></a><button className="btn" disabled={busy}>{busy ? 'Sending' : 'Send request'}</button></div>
    <aside className="side quote sticky" id="sum"><h2 style={{ fontSize: 27 }}>{t?.name ?? 'Your own plan'}</h2><p style={{ marginTop: 6 }}>{nice(date)} to {nice(addDays(date, days - 1))}</p><div className="paper"><Sums q={q} was={t?.was} />{!t && <p style={{ fontSize: 15 }}>This is the cab price only. If you want us to book your stay, say so and we will add it to your quote.</p>}<p style={{ fontSize: 15 }}>{q.cab ? `Advance after we confirm: ${rs(q.advance)}` : 'Your group needs more than one cab. We will add it to your quote.'}</p></div></aside></form>;
}
const Note = ({ s }: { s: FormState }) => s.error ? <p className="err" role="alert">{s.error}</p> : null;
const Done = ({ s }: { s: FormState }) => <p className="ok" role="status">{s.done!.title}</p>;
export function AskForm() {
  const [s, act, busy] = useActionState(askQuestion, none);
  return <form action={act} className="stack"><h2 style={{ fontSize: 27 }}>Ask us anything</h2>{s.done ? <Done s={s} /> : <><Trap /><Note s={s} /><label className="f">Your name<input name="name" required autoComplete="name" /></label><label className="f">WhatsApp number<input name="mobile" type="tel" required autoComplete="tel" /></label><label className="f">Your question<textarea name="question" rows={4} required maxLength={1000} /></label><button className="btn" disabled={busy}>Send question</button></>}</form>;
}
export function StoryForm() {
  const [s, act, busy] = useActionState(sendStory, none);
  return <form action={act} className="stack paper">{s.done ? <Done s={s} /> : <><Trap /><Note s={s} /><div className="grid" style={{ ['--min' as string]: '180px', gap: 14 }}><label className="f">Your name<input name="name" required maxLength={100} /></label><label className="f">Your city<input name="city" maxLength={80} /></label><label className="f">Your trip<input name="trip" maxLength={120} placeholder="Manali, March" /></label><label className="f">Rating<select name="rating" defaultValue=""><option value="" disabled>Choose</option>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} out of 5</option>)}</select></label></div><label className="f">Your story<textarea name="story" rows={4} required maxLength={1500} /></label><label className="f">A photo from the trip <span className="hint">Optional</span><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" /></label><button className="btn" disabled={busy}>Send my story</button></>}</form>;
}
export function MailForm() {
  const [s, act, busy] = useActionState(subscribe, none);
  return s.done ? <Done s={s} /> : <form action={act}><Trap /><label className="f">Snow and road news by email<input name="email" type="email" required autoComplete="email" style={{ color: 'var(--ink)' }} /></label>{s.error && <p style={{ marginTop: 8 }} role="alert">{s.error}</p>}<button className="btn" disabled={busy} style={{ marginTop: 10 }}>Sign up</button></form>;
}
