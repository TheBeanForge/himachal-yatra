'use client';
import { CheckCircle2Icon, MessageCircleIcon, MinusIcon, PlusIcon } from 'lucide-react';
import { useActionState, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { sendCab, sendRequest, type FormState } from '@/app/(site)/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { addDays, monthRange, nice, rs } from '@/lib/format';
import { quote, type Rules } from '@/lib/quote';
import { Price } from './price';

const none: FormState = {};
export const Field = ({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) => <Label className={`block text-md leading-normal font-semibold ${className}`}><span className="mb-1 block md:mb-1.5">{label}{hint && <span className="font-normal text-muted-foreground"> ({hint})</span>}</span>{children}</Label>;
const Trap = () => <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>;
export function Count({ name, label, n, set, max, one }: { name: string; label: string; n: number; set: (n: number) => void; max: number; one: string }) {
  return <div className="text-md font-semibold"><span className="mb-1 block md:mb-1.5">{label}</span><input type="hidden" name={name} value={n} /><div className="flex h-11 items-center justify-between md:h-12 rounded-lg border border-input bg-white">
    <button type="button" aria-label={`One ${one} fewer`} disabled={n <= 1} onClick={() => set(n - 1)} className="grid h-full w-11 grid-cols-1 place-items-center gap-0 text-sky disabled:opacity-35"><MinusIcon className="size-5" /></button><span aria-live="polite" className="text-lg">{n}</span>
    <button type="button" aria-label={`One more ${one}`} disabled={n >= max} onClick={() => set(n + 1)} className="grid h-full w-11 grid-cols-1 place-items-center gap-0 text-sky disabled:opacity-35"><PlusIcon className="size-5" /></button></div></div>;
}
/** Typed answers are kept in state, so an error never empties the form. */
function useText<K extends string>(first: Record<K, string>) {
  const [v, setV] = useState(first);
  return (k: K) => ({ name: k, value: v[k], onChange: (e: { target: { value: string } }) => setV(x => ({ ...x, [k]: e.target.value })) });
}
function Person({ bind }: { bind: (k: 'name' | 'mobile' | 'whatsapp') => ComponentProps<'input'> }) {
  const [other, setOther] = useState(false);
  return <><Field label="Your name"><Input required minLength={2} maxLength={100} autoComplete="name" {...bind('name')} /></Field>
    <Field label="Mobile number"><Input required type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="10-digit number" {...bind('mobile')} /></Field>
    <label className="flex min-h-11 items-center gap-3 text-md sm:col-span-2"><input type="checkbox" checked={other} onChange={e => setOther(e.target.checked)} className="size-5 accent-(--brand)" />My WhatsApp number is different</label>
    {other && <Field label="WhatsApp number" className="sm:col-span-2"><Input required type="tel" inputMode="tel" maxLength={20} {...bind('whatsapp')} /></Field>}</>;
}
function Problem({ state }: { state: FormState }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.error) { ref.current?.focus({ preventScroll: true }); ref.current?.scrollIntoView({ block: 'center' }); } }, [state]);
  return state.error ? <p ref={ref} role="alert" tabIndex={-1} className="rounded-lg bg-[#fdeceb] px-4 py-3 font-semibold text-destructive">{state.error}</p> : null;
}
/** The request is already saved when this shows. WhatsApp then opens by itself with the details filled in. */
export function Sent({ done, ads }: { done: NonNullable<FormState['done']>; ads: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'center' });
    const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    if (g && done.number) { if (ads) g('event', 'conversion', { send_to: ads }); g('event', 'generate_lead'); }
    if (done.whatsapp) location.assign(done.whatsapp);
  }, [done, ads]);
  return <div ref={box} role="status" className="flex flex-col items-start gap-3 rounded-xl border border-border bg-white p-5 sm:p-8"><CheckCircle2Icon className="size-10 text-primary" /><h2 className="text-2xl">{done.title}</h2>
    {done.number && <p className="text-lg">Your enquiry number is <b className="whitespace-nowrap">{done.number}</b></p>}
    <p>{done.whatsapp ? 'WhatsApp is opening with your details. Press Send there and our team will reply.' : 'Our travel team will contact you shortly.'}</p>
    {done.whatsapp && <Button asChild size="lg" className="w-full no-underline sm:w-auto"><a href={done.whatsapp}><MessageCircleIcon />Open WhatsApp</a></Button>}</div>;
}
export type TripOption = { slug: string; name: string; days: number; perPerson: number; was: number; minSeats: number; months: number[] };
export function RequestForm({ trips, specials, rules, cities, first, min, ads }: { trips: TripOption[]; specials: { slug: string; name: string }[]; rules: Rules; cities: { id: number; name: string }[]; first: { trip: string; date: string; people: number; days: number; city: string }; min: string; ads: string }) {
  const [state, act, busy] = useActionState(sendRequest, none), bind = useText({ name: '', mobile: '', whatsapp: '', email: '', note: '', otherCity: '' });
  const [slug, setSlug] = useState(first.trip), [date, setDate] = useState(first.date), [n, setN] = useState(first.people), [d, setD] = useState(first.days), [city, setCity] = useState(first.city);
  const t = trips.find(x => x.slug === slug), special = specials.find(x => `special:${x.slug}` === slug), days = t?.days ?? d, q = quote(rules, { perPerson: t?.perPerson ?? 0, days, people: n, date, minSeats: t?.minSeats ?? 0 }), known = !special && (!t || (t.perPerson > 0 && days > 0)), shut = !!t?.months.length && !t.months.includes(Number(date.slice(5, 7)));
  if (state.done) return <Sent done={state.done} ads={ads} />;
  return <form action={act} className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_340px]"><Trap />
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-white p-3.5 sm:gap-4 sm:grid-cols-2 sm:p-6">
      {state.error && <div className="sm:col-span-2"><Problem state={state} /></div>}
      <Field label="Tour package" className="sm:col-span-2"><NativeSelect name="trip" value={slug} onChange={e => setSlug(e.target.value)}><option value="">My own plan</option><optgroup label="Signature Packages">{trips.map(x => <option key={x.slug} value={x.slug}>{x.name}{x.days > 0 && `, ${x.days} days`}</option>)}</optgroup>{specials.length > 0 && <optgroup label="Special Packages">{specials.map(x => <option key={x.slug} value={`special:${x.slug}`}>{x.name}</option>)}</optgroup>}</NativeSelect></Field>
      <Field label="Starting from"><NativeSelect name="city" value={city} onChange={e => setCity(e.target.value)}>{cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}<option value="other">Another city</option></NativeSelect></Field>
      {city === 'other' && <Field label="Your city"><Input required maxLength={120} {...bind('otherCity')} /></Field>}
      <Field label="Travel date"><Input type="date" name="date" required min={min} max={addDays(min, 730)} value={date} onChange={e => setDate(e.target.value || date)} /></Field>
      <Count name="people" label="Travellers" one="traveller" n={n} set={setN} max={50} />
      {!t && <Count name="days" label="Days" one="day" n={d} set={setD} max={30} />}
      {shut && t && <p className="rounded-lg bg-accent px-4 py-3 sm:col-span-2">This road is usually open {monthRange(t.months)}. You can still send the request and we will suggest another route.</p>}
      <hr className="border-border sm:col-span-2" />
      <Person bind={bind} />
      <Field label="Email" hint="optional"><Input type="email" autoComplete="email" maxLength={190} {...bind('email')} /></Field>
      <Field label="Anything we should know?" hint="optional" className="sm:col-span-2"><Textarea rows={3} maxLength={1000} placeholder="Children, elders, hotel choice, places to add" {...bind('note')} /></Field>
      <div className="sm:col-span-2"><Button size="lg" disabled={busy} className="w-full">{busy ? 'Sending…' : 'Send request'}</Button><p className="mt-3 text-center text-sm text-muted-foreground">Your request is saved, then WhatsApp opens so we can talk.</p></div></div>
    <aside className="order-first rounded-xl bg-muted p-3.5 sm:p-6 lg:sticky lg:top-24 lg:order-none"><h2 className="text-xl">{t?.name ?? special?.name ?? 'Your own plan'}</h2><p className="mt-1 text-muted-foreground">{nice(date)}{days > 0 && ` to ${nice(addDays(date, days - 1))}`}</p>
      {known ? <p className="mt-3"><b className="text-2xl">{rs(q.total)}</b> for {n}</p> : null}<p className="mt-1 text-sm text-muted-foreground">{!known ? null : !q.cab ? 'Your group needs more than one cab. We will add it.' : t ? `Estimate with ${q.cab.name} and tax.` : `Estimate for ${q.cab.name} and tax. Stay is extra.`} We share the final price on WhatsApp.</p></aside></form>;
}
export type CabFormProps = { places: string[]; cabs: { id: number; name: string; seats: number }[]; min: string; ads: string; from?: string; to?: string };
export function CabForm({ places, cabs, min, ads, from = '', to = '' }: CabFormProps) {
  const [state, act, busy] = useActionState(sendCab, none), bind = useText({ name: '', mobile: '', whatsapp: '', from, to, otherFrom: '', otherTo: '', date: addDays(min, 1), back: '', time: '10:00', cab: '' });
  const [way, setWay] = useState<'one' | 'round'>('one'), a = bind('from'), b = bind('to'), start = bind('date'), list = (skip: string) => places.filter(p => p !== skip);
  if (state.done) return <Sent done={state.done} ads={ads} />;
  return <form action={act} className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4"><Trap />
    {state.error && <div className="sm:col-span-2"><Problem state={state} /></div>}
    <fieldset className="grid grid-cols-2 gap-2 sm:col-span-2"><legend className="sr-only">Kind of ride</legend>{([['one', 'One way'], ['round', 'Round trip']] as const).map(([k, t]) => <label key={k} className="flex h-11 cursor-pointer text-md md:h-12 md:text-base items-center justify-center rounded-lg border border-input font-semibold has-checked:border-sky has-checked:bg-sky has-checked:text-white has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"><input type="radio" name="way" value={k} checked={way === k} onChange={() => setWay(k)} className="sr-only" />{t}</label>)}</fieldset>
    <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:gap-4"><Field label="From"><NativeSelect required {...a}><option value="" disabled>Pickup city</option>{list(b.value).map(p => <option key={p}>{p}</option>)}<option value="other">Another place</option></NativeSelect></Field>
    <Field label="To"><NativeSelect required {...b}><option value="" disabled>Drop city</option>{list(a.value).map(p => <option key={p}>{p}</option>)}<option value="other">Another place</option></NativeSelect></Field></div>
    {a.value === 'other' && <Field label="Pickup place"><Input required maxLength={80} {...bind('otherFrom')} /></Field>}
    {b.value === 'other' && <Field label="Drop place"><Input required maxLength={80} {...bind('otherTo')} /></Field>}
    <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:gap-4"><Field label="Pickup date"><Input type="date" required min={min} max={addDays(min, 730)} className="px-2.5" {...start} /></Field>
      <Field label="Pickup time"><Input type="time" required className="px-2.5" {...bind('time')} /></Field></div>
    {way === 'round' && <Field label="Return date"><Input type="date" required min={start.value || min} max={addDays(start.value || min, 60)} {...bind('back')} /></Field>}
    <Field label="Car" className={way === 'round' ? '' : 'sm:col-span-2'}><NativeSelect {...bind('cab')}><option value="">Suggest one for me</option>{cabs.map(c => <option key={c.id} value={c.id}>{c.name}, {c.seats} seats</option>)}</NativeSelect></Field>
    <Person bind={bind} />
    <Button size="lg" disabled={busy} className="w-full sm:col-span-2">{busy ? 'Sending…' : 'Request my cab'}</Button></form>;
}
export function TripQuote({ trip, rules, start, min, city, people }: { trip: TripOption; rules: Rules; start: string; min: string; city: string; people: number }) {
  const [n, setN] = useState(people), [date, setDate] = useState(start), q = quote(rules, { perPerson: trip.perPerson, days: trip.days, people: n, date, minSeats: trip.minSeats }), shut = trip.months.length > 0 && !trip.months.includes(Number(date.slice(5, 7)));
  return <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-3.5 md:gap-4 md:p-5 lg:sticky lg:top-24">{trip.perPerson > 0 && <p><b className="text-3xl"><Price now={trip.perPerson} was={trip.was} /></b> per person</p>}
    <Field label="Travel date"><Input type="date" min={min} value={date} onChange={e => e.target.value && setDate(e.target.value)} /></Field><Count name="people" label="Travellers" one="traveller" n={n} set={setN} max={50} />
    {shut && <p className="rounded-lg bg-accent px-4 py-3">This road is usually open {monthRange(trip.months)}. Ask us for another route.</p>}
    {trip.perPerson > 0 && trip.days > 0 && <dl className="flex flex-col gap-1 border-t border-border pt-3 text-md md:gap-1.5 md:pt-4 md:text-base">{([[`Trip for ${n}`, q.tripCost], ...(q.cab ? [[q.cab.name, q.cabCost]] : []), ...(q.seasonCost > 0 ? [[q.seasonName, q.seasonCost]] : []), ...q.taxes.map(t => [t.name, t.amount])] as [string, number][]).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt>{k}</dt><dd>{rs(v)}</dd></div>)}<div className="mt-1 flex items-baseline justify-between gap-4 text-xl font-bold"><dt>Estimate</dt><dd>{rs(q.total)}</dd></div></dl>}
    {!q.cab && <p className="text-sm text-muted-foreground">Your group needs more than one cab. We will add it to the final price.</p>}
    <Button asChild size="lg" className="w-full no-underline"><a href={`/book?trip=${trip.slug}&date=${date}&people=${n}${city ? `&from=${city}` : ''}`}>Book Today</a></Button><p className="text-center text-sm text-muted-foreground">We share the final price on WhatsApp.</p></div>;
}
