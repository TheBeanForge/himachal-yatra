'use client';
import {
  ArrowUpDownIcon,
  BadgeIndianRupeeIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  CarFrontIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  CircleIcon,
  ClockIcon,
  LuggageIcon,
  MapPinIcon,
  MessageCircleIcon,
  MinusIcon,
  PhoneIcon,
  PlusIcon,
  UserRoundIcon,
  type LucideIcon,
} from 'lucide-react';
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from 'react';
import { sendCab, sendRequest, type FormState } from '@/app/(site)/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { addDays, count, monthRange, nice, rs, runsOn, today, travelDate } from '@/lib/format';
import { startPack, type Pack } from '@/lib/packs';
import { quote, sedanFits, type Rules } from '@/lib/quote';
import { Price } from './price';
import { Trap } from './trap';

const none: FormState = {};

const Field = ({
  label,
  hint,
  children,
  className = '',
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) => (
  <Label className={`block text-md leading-normal font-semibold ${className}`}>
    <span className="mb-1 block md:mb-1.5">
      {label}
      {hint && <span className="font-normal text-muted-foreground"> ({hint})</span>}
    </span>
    {children}
  </Label>
);

/** One big box with an icon. The whole box is the field, so a tap anywhere opens the list or the calendar. */
export const Box = ({
  icon: Icon,
  label,
  children,
  className = '',
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
  className?: string;
}) => (
  <Label
    className={`relative block font-normal [&_:is(input,select)]:!h-13 [&_:is(input,select)]:!rounded-xl [&_:is(input,select)]:!pt-5 [&_:is(input,select)]:!pb-0 [&_:is(input,select)]:!pl-12 [&_input]:relative [&_input::-webkit-calendar-picker-indicator]:absolute [&_input::-webkit-calendar-picker-indicator]:inset-0 [&_input::-webkit-calendar-picker-indicator]:size-full [&_input::-webkit-calendar-picker-indicator]:cursor-pointer [&_input::-webkit-calendar-picker-indicator]:opacity-0 ${className}`}
  >
    <span className="pointer-events-none absolute top-2 left-12 z-10 text-xs leading-none font-semibold text-primary">
      {label}
    </span>
    <span className="pointer-events-none absolute top-2.5 left-3 z-10 flex h-8 items-center border-r border-border pr-2">
      <Icon className="size-5 text-primary" aria-hidden />
    </span>
    {children}
  </Label>
);

function Count({
  name,
  label,
  n,
  set,
  max,
  one,
  boxed = false,
}: {
  name: string;
  label: string;
  n: number;
  set: (n: number) => void;
  max: number;
  one: string;
  boxed?: boolean;
}) {
  return (
    <div className={`text-md font-semibold ${boxed ? 'max-[359px]:col-span-2' : ''}`}>
      {!boxed && <span className="mb-1 block md:mb-1.5">{label}</span>}
      <input type="hidden" name={name} value={n} />
      <div
        className={`flex items-center justify-between border border-input bg-white ${boxed ? 'h-13 rounded-xl' : 'h-11 rounded-xl md:h-12'}`}
      >
        <button
          type="button"
          aria-label={`One ${one} fewer`}
          disabled={n <= 1}
          onClick={() => set(n - 1)}
          className="grid h-full w-11 grid-cols-1 place-items-center gap-0 text-sky disabled:opacity-35"
        >
          <MinusIcon className="size-5" />
        </button>
        <span className="text-center text-lg leading-tight">
          {boxed && <span className="block text-xs leading-tight text-primary">{label}</span>}
          <span aria-live="polite">{n}</span>
        </span>
        <button
          type="button"
          aria-label={`One more ${one}`}
          disabled={n >= max}
          onClick={() => set(n + 1)}
          className="grid h-full w-11 grid-cols-1 place-items-center gap-0 text-sky disabled:opacity-35"
        >
          <PlusIcon className="size-5" />
        </button>
      </div>
    </div>
  );
}

/** React empties a form after its action runs, which would change the chosen cities. Sending it this way keeps them. */
const keep = (act: (data: FormData) => void) => ({
  action: act,
  onSubmit: (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => act(data));
  },
});

/** Typed answers are kept in state, so an error never empties the form. */
function useText<K extends string>(first: Record<K, string>) {
  const [v, setV] = useState(first);
  return (k: K) => ({
    name: k,
    value: v[k],
    onChange: (e: { target: { value: string } }) => setV(x => ({ ...x, [k]: e.target.value })),
  });
}

function Person({
  bind,
  boxed = false,
}: {
  bind: (k: 'name' | 'mobile' | 'whatsapp') => ComponentProps<'input'>;
  boxed?: boolean;
}) {
  const [other, setOther] = useState(false);
  const name = (
    <Input
      required
      minLength={2}
      maxLength={100}
      autoComplete="name"
      placeholder={boxed ? 'Full name' : undefined}
      {...bind('name')}
    />
  );
  const mobile = (
    <Input
      required
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      maxLength={20}
      placeholder="10-digit number"
      {...bind('mobile')}
    />
  );
  const whatsapp = <Input required type="tel" inputMode="tel" maxLength={20} {...bind('whatsapp')} />;
  return (
    <>
      {boxed ? (
        <>
          <Box icon={UserRoundIcon} label="Your name" className="@3xl:col-span-6">
            {name}
          </Box>
          <Box icon={PhoneIcon} label="Mobile number" className="@3xl:col-span-6">
            {mobile}
          </Box>
        </>
      ) : (
        <>
          <Field label="Your name">{name}</Field>
          <Field label="Mobile number">{mobile}</Field>
        </>
      )}
      <label
        className={`flex min-h-11 items-center gap-3 text-md ${boxed ? `@md:col-span-2 ${other ? '@3xl:col-span-12' : '@3xl:col-span-8'}` : 'sm:col-span-2'}`}
      >
        <input
          type="checkbox"
          checked={other}
          onChange={e => setOther(e.target.checked)}
          className="size-5 accent-(--brand)"
        />
        My WhatsApp number is different
      </label>
      {other &&
        (boxed ? (
          <Box icon={MessageCircleIcon} label="WhatsApp number" className="@md:col-span-2 @3xl:col-span-8">
            {whatsapp}
          </Box>
        ) : (
          <Field label="WhatsApp number" className="sm:col-span-2">
            {whatsapp}
          </Field>
        ))}
    </>
  );
}

function Problem({ state }: { state: FormState }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.error) {
      ref.current?.focus({ preventScroll: true });
      ref.current?.scrollIntoView({ block: 'center' });
    }
  }, [state]);
  return state.error ? (
    <p
      ref={ref}
      role="alert"
      tabIndex={-1}
      className="rounded-xl bg-[#f8e6e1] px-4 py-3 font-semibold text-destructive"
    >
      {state.error}
    </p>
  ) : null;
}

/** The request is already saved when this shows. WhatsApp then opens by itself with the details filled in. */
function Sent({ done, ads }: { done: NonNullable<FormState['done']>; ads: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'center' });
    const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    if (g && done.number) {
      if (ads) g('event', 'conversion', { send_to: ads });
      g('event', 'generate_lead');
    }
    if (done.whatsapp) location.assign(done.whatsapp);
  }, [done, ads]);
  return (
    <div ref={box} role="status" className="flex flex-col items-start gap-3 card p-5 sm:p-8">
      <CheckCircle2Icon className="size-10 text-primary" />
      <h2 className="text-2xl">{done.title}</h2>
      {done.number && (
        <p className="text-lg">
          Your enquiry number is <b className="whitespace-nowrap">{done.number}</b>
        </p>
      )}
      <p>
        {done.whatsapp
          ? 'WhatsApp is opening with your details. Press Send there and our team will reply.'
          : 'Our travel team will contact you shortly.'}
      </p>
      {done.whatsapp && (
        <Button asChild size="lg" className="w-full no-underline sm:w-auto">
          <a href={done.whatsapp}>
            <MessageCircleIcon />
            Open WhatsApp
          </a>
        </Button>
      )}
    </div>
  );
}

const BIGGER = 'Your group needs a bigger cab. We share that price on WhatsApp.';

/** The choices of a special package, with the fixed price of each. */
const packOptions = (list: Pack[]) =>
  list.map(p => (
    <option key={p.key} value={p.key}>
      {p.name}, {rs(p.price)}
    </option>
  ));

export type TripOption = {
  slug: string;
  name: string;
  days: number;
  sedan: number;
  was: number;
  minSeats: number;
  months: number[];
};

export function RequestForm({
  trips,
  specials,
  rules,
  cities,
  first,
  min,
  ads,
}: {
  trips: TripOption[];
  specials: { slug: string; name: string; packs: Pack[] }[];
  rules: Rules;
  cities: { id: number; name: string }[];
  first: { trip: string; date: string; people: number; days: number; city: string; pack: string };
  min: string;
  ads: string;
}) {
  const [state, act, busy] = useActionState(sendRequest, none);
  const bind = useText({ name: '', mobile: '', whatsapp: '', email: '', note: '', otherCity: '' });
  const [slug, setSlug] = useState(first.trip);
  const [date, setDate] = useState(first.date);
  const [n, setN] = useState(first.people);
  const [d, setD] = useState(first.days);
  const [city, setCity] = useState(first.city);
  const t = trips.find(x => x.slug === slug);
  const special = specials.find(x => `special:${x.slug}` === slug);
  const [packKey, setPack] = useState(first.pack);
  const pack = startPack(special?.packs ?? [], packKey);
  const days = t?.days ?? (pack ? 0 : d);
  const fits = sedanFits(n, t?.minSeats);
  const q = quote(rules, { price: t?.sedan ?? 0, days, people: n, date, minSeats: t?.minSeats ?? 0 });
  const known = !special && days > 0 && (!t || (t.sedan > 0 && fits));
  const shut = !!t && !runsOn(t.months, date);
  let about = '';
  if (t && !fits) about = BIGGER;
  else if (known && !q.cab) about = 'Your group needs more than one cab. We will add it.';
  else if (known && t) about = 'For the whole trip, up to 4 travellers.';
  else if (known) about = `Estimate for ${q.cab?.name} and tax. Stay is extra.`;
  if (state.done) return <Sent done={state.done} ads={ads} />;
  return (
    <form {...keep(act)} className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_340px]">
      <Trap />
      <div className="grid grid-cols-1 gap-3 card p-3.5 sm:gap-4 sm:grid-cols-2 sm:p-6">
        {state.error && (
          <div className="sm:col-span-2">
            <Problem state={state} />
          </div>
        )}
        <Field label="Tour package" className="sm:col-span-2">
          <NativeSelect name="trip" value={slug} onChange={e => setSlug(e.target.value)}>
            <option value="">My own plan</option>
            <optgroup label="Signature Packages">
              {trips.map(x => (
                <option key={x.slug} value={x.slug}>
                  {x.name}
                  {x.days > 0 && `, ${x.days} days`}
                </option>
              ))}
            </optgroup>
            {specials.length > 0 && (
              <optgroup label="Special Packages">
                {specials.map(x => (
                  <option key={x.slug} value={`special:${x.slug}`}>
                    {x.name}
                  </option>
                ))}
              </optgroup>
            )}
          </NativeSelect>
        </Field>
        {pack && (
          <Field label="Package" className="sm:col-span-2">
            <NativeSelect name="pack" value={pack.key} onChange={e => setPack(e.target.value)}>
              {packOptions(special!.packs)}
            </NativeSelect>
          </Field>
        )}
        <Field label="Starting from">
          <NativeSelect name="city" value={city} onChange={e => setCity(e.target.value)}>
            {cities.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="other">Another city</option>
          </NativeSelect>
        </Field>
        {city === 'other' && (
          <Field label="Your city">
            <Input required maxLength={120} {...bind('otherCity')} />
          </Field>
        )}
        <Field label="Travel date">
          <Input
            type="date"
            name="date"
            required
            min={min}
            max={addDays(min, 730)}
            value={date}
            onChange={e => setDate(e.target.value || date)}
          />
        </Field>
        <Count name="people" label="Travellers" one="traveller" n={n} set={setN} max={50} />
        {!t && !pack && <Count name="days" label="Days" one="day" n={d} set={setD} max={30} />}
        {shut && (
          <p className="rounded-xl bg-accent px-4 py-3 sm:col-span-2">
            This road is usually open {monthRange(t.months)}. You can still send the request and we will suggest another
            route.
          </p>
        )}
        <hr className="border-border sm:col-span-2" />
        <Person bind={bind} />
        <Field label="Email" hint="optional">
          <Input type="email" autoComplete="email" maxLength={190} {...bind('email')} />
        </Field>
        <Field label="Anything we should know?" hint="optional" className="sm:col-span-2">
          <Textarea
            rows={3}
            maxLength={1000}
            placeholder="Children, elders, hotel choice, places to add"
            {...bind('note')}
          />
        </Field>
        <div className="sm:col-span-2">
          <Button size="lg" disabled={busy} className="w-full">
            {busy ? 'Sending…' : 'Send request'}
          </Button>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Your request is saved, then WhatsApp opens so we can talk.
          </p>
        </div>
      </div>
      <aside className="order-first card p-3.5 sm:p-6 lg:sticky lg:top-24 lg:order-none">
        <h2 className="text-xl">{t?.name ?? special?.name ?? 'Your own plan'}</h2>
        <p className="mt-1 text-muted-foreground">
          {nice(date)}
          {days > 0 && ` to ${nice(addDays(date, days - 1))}`}
        </p>
        {known && (
          <p className="mt-3">
            <b className="text-2xl">
              <Price now={q.total} was={t && !q.seasonCost ? t.was : 0} />
            </b>{' '}
            {t ? 'per sedan' : `for ${n}`}
          </p>
        )}
        {pack ? (
          <>
            <p className="mt-3">
              <b className="text-2xl">{rs(pack.price * n)}</b> for {n}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {pack.name}, {rs(pack.price)} per person.
            </p>
          </>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">{about} We share the final price on WhatsApp.</p>
        )}
      </aside>
    </form>
  );
}

export type QuickTour = {
  value: string;
  name: string;
  days: number;
  sedan: number;
  was: number;
  pickup: string;
  people: number;
  months: number[];
  special: boolean;
  packs: Pack[];
};

export type QuickStart = { tour: string; date: string; people: number; city: string; pack: string };

/** The short form in the Book Today popup. It is saved the same way as the full request page. */
export function QuickForm({
  tours,
  start,
  ads,
  onPick,
}: {
  tours: QuickTour[];
  start: QuickStart;
  ads: string;
  onPick: (tour: string) => void;
}) {
  const min = today();
  const [state, act, busy] = useActionState(sendRequest, none);
  const bind = useText({
    name: '',
    mobile: '',
    note: '',
    date: travelDate(start.date, min),
  });
  const [tour, setTour] = useState(start.tour);
  const [n, setN] = useState(count(start.people, 50, 4));
  const t = tours.find(x => x.value === tour);
  const [packKey, setPack] = useState(start.pack);
  const pack = startPack(t?.packs ?? [], packKey);
  const date = bind('date');
  const shut = !!t && !runsOn(t.months, date.value);
  if (state.done) return <Sent done={state.done} ads={ads} />;
  const list = (special: boolean) =>
    tours
      .filter(x => x.special === special)
      .map(x => (
        <option key={x.value} value={x.value}>
          {x.name}
        </option>
      ));
  return (
    <form {...keep(act)} className="grid grid-cols-2 gap-2.5">
      <Trap />
      {start.city && <input type="hidden" name="city" value={start.city} />}
      {state.error && (
        <div className="col-span-2">
          <Problem state={state} />
        </div>
      )}
      <div className="col-span-2">
        <Box icon={LuggageIcon} label="Tour package">
          <NativeSelect
            name="trip"
            required
            value={tour}
            onChange={e => {
              setTour(e.target.value);
              onPick(e.target.value);
            }}
          >
            {!start.tour && (
              <option value="" disabled>
                Choose a package
              </option>
            )}
            <optgroup label="Signature Packages">{list(false)}</optgroup>
            <optgroup label="Special Packages">{list(true)}</optgroup>
          </NativeSelect>
        </Box>
        {t && t.days > 0 && t.sedan > 0 && (
          <span className="mt-1 block text-sm font-normal text-muted-foreground">
            {t.days} days,{' '}
            <b className="text-primary">
              <Price now={t.sedan} was={t.was} />
            </b>{' '}
            per sedan{t.pickup && `, pickup ${t.pickup}`}
            {!sedanFits(n) && <span className="mt-0.5 block font-semibold text-foreground">{BIGGER}</span>}
          </span>
        )}
      </div>
      {pack && (
        <div className="col-span-2">
          {tour === start.tour && pack.key === start.pack ? (
            <p className="rounded-xl bg-secondary px-4 py-2.5">
              <input type="hidden" name="pack" value={pack.key} />
              <b>{pack.name}</b>, {rs(pack.price)} per person
            </p>
          ) : (
            <Box icon={BadgeIndianRupeeIcon} label="Package, price per person">
              <NativeSelect name="pack" value={pack.key} onChange={e => setPack(e.target.value)}>
                {packOptions(t!.packs)}
              </NativeSelect>
            </Box>
          )}
          <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">
            <b className="text-primary">{rs(pack.price * n)}</b> for {n} {n === 1 ? 'traveller' : 'travellers'}
          </p>
        </div>
      )}
      <Box icon={UserRoundIcon} label="Your name" className="col-span-2 sm:col-span-1">
        <Input required minLength={2} maxLength={100} autoComplete="name" placeholder="Full name" {...bind('name')} />
      </Box>
      <Box icon={PhoneIcon} label="Mobile number" className="col-span-2 sm:col-span-1">
        <Input
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={20}
          placeholder="10-digit number"
          {...bind('mobile')}
        />
      </Box>
      <Count name="people" label="Travellers" one="traveller" n={n} set={setN} max={50} boxed />
      <Box icon={CalendarDaysIcon} label="Travel date" className="max-[359px]:col-span-2">
        <Input type="date" required min={min} max={addDays(min, 730)} className="pr-2" {...date} />
      </Box>
      {shut && (
        <p className="col-span-2 rounded-xl bg-accent px-3 py-2 text-sm">
          This road is usually open {monthRange(t.months)}. Send the request and we will suggest another route.
        </p>
      )}
      <Field label="Message" hint="optional" className="col-span-2">
        <Textarea
          rows={2}
          maxLength={1000}
          placeholder={pack ? 'Starting city and where you want to go' : 'Starting city, budget or questions'}
          {...bind('note')}
        />
      </Field>
      <Button size="lg" disabled={busy} className="col-span-2 w-full">
        <CalendarCheckIcon />
        {busy ? 'Sending…' : 'Plan my trip'}
      </Button>
    </form>
  );
}

export type CabFormProps = {
  places: string[];
  cabs: { id: number; name: string; seats: number }[];
  min: string;
  ads: string;
  from?: string;
  to?: string;
};

export function CabForm({ places, cabs, min, ads, from = '', to = '' }: CabFormProps) {
  const [state, act, busy] = useActionState(sendCab, none);
  const bind = useText({
    name: '',
    mobile: '',
    whatsapp: '',
    from,
    to,
    otherFrom: '',
    otherTo: '',
    date: addDays(min, 1),
    back: '',
    time: '10:00',
    cab: '',
  });
  const [way, setWay] = useState<'one' | 'round'>('one');
  const a = bind('from');
  const b = bind('to');
  const start = bind('date');
  const otherA = bind('otherFrom');
  const otherB = bind('otherTo');
  const swap = () => {
    a.onChange({ target: { value: b.value } });
    b.onChange({ target: { value: a.value } });
    otherA.onChange({ target: { value: otherB.value } });
    otherB.onChange({ target: { value: otherA.value } });
  };
  const wide = way === 'round' ? '@3xl:col-span-3' : '@3xl:col-span-4';
  const list = (skip: string) => places.filter(p => p !== skip);
  if (state.done) return <Sent done={state.done} ads={ads} />;
  return (
    <form {...keep(act)} className="@container">
      <Trap />
      {/* The columns follow the width of the box, so the same form fits the popup and the full page. */}
      <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2 @3xl:grid-cols-12 @3xl:gap-4">
        {state.error && (
          <div className="@md:col-span-2 @3xl:col-span-12">
            <Problem state={state} />
          </div>
        )}
        <fieldset className="@md:col-span-2 @3xl:col-span-12">
          <legend className="sr-only">Trip type</legend>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1 @3xl:w-80">
            {(
              [
                ['one', 'One way'],
                ['round', 'Round trip'],
              ] as const
            ).map(([k, t]) => {
              const Mark = way === k ? CheckCircle2Icon : CircleIcon;
              return (
                <label
                  key={k}
                  className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg text-md font-semibold text-foreground has-checked:bg-primary has-checked:text-white has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-primary/45"
                >
                  <input
                    type="radio"
                    name="way"
                    value={k}
                    checked={way === k}
                    onChange={() => setWay(k)}
                    className="sr-only"
                  />
                  <Mark className="size-4.5" aria-hidden />
                  {t}
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="relative grid gap-2.5 @md:col-span-2 @md:grid-cols-2 @md:gap-13 @3xl:col-span-12">
          <Box icon={CircleDotIcon} label="From">
            <NativeSelect required {...a}>
              <option value="" disabled>
                Pickup city
              </option>
              {list(b.value).map(p => (
                <option key={p}>{p}</option>
              ))}
              <option value="other">Another place</option>
            </NativeSelect>
          </Box>
          <Box icon={MapPinIcon} label="To">
            <NativeSelect required {...b}>
              <option value="" disabled>
                Drop city
              </option>
              {list(a.value).map(p => (
                <option key={p}>{p}</option>
              ))}
              <option value="other">Another place</option>
            </NativeSelect>
          </Box>
          <button
            type="button"
            aria-label="Swap pickup and drop"
            onClick={swap}
            className="absolute top-1/2 right-12 z-10 grid size-11 -translate-y-1/2 @md:right-1/2 @md:translate-x-1/2 @md:shadow-none cursor-pointer place-items-center rounded-full border border-border bg-white text-sky shadow-md hover:bg-sky hover:text-white"
          >
            <ArrowUpDownIcon className="size-5 @md:rotate-90" />
          </button>
        </div>
        {a.value === 'other' && (
          <Field label="Pickup place" className="@3xl:col-span-6">
            <Input required maxLength={80} {...otherA} />
          </Field>
        )}
        {b.value === 'other' && (
          <Field label="Drop place" className="@3xl:col-span-6">
            <Input required maxLength={80} {...otherB} />
          </Field>
        )}
        <div className="grid grid-cols-2 gap-2.5 max-[359px]:grid-cols-1 @md:col-span-2 @3xl:contents">
          <Box icon={CalendarDaysIcon} label="Pickup date" className={wide}>
            <Input type="date" required min={min} max={addDays(min, 730)} className="pr-2" {...start} />
          </Box>
          <Box icon={ClockIcon} label="Pickup time" className={wide}>
            <Input type="time" required className="pr-2" {...bind('time')} />
          </Box>
          {way === 'round' && (
            <Box icon={CalendarDaysIcon} label="Return date" className={wide}>
              <Input
                type="date"
                required
                min={start.value || min}
                max={addDays(start.value || min, 60)}
                {...bind('back')}
              />
            </Box>
          )}
          <Box icon={CarFrontIcon} label="Car" className={`${way === 'round' ? '' : 'min-[360px]:col-span-2'} ${wide}`}>
            <NativeSelect {...bind('cab')}>
              <option value="">Any car</option>
              {cabs.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}, {c.seats} seats
                </option>
              ))}
            </NativeSelect>
          </Box>
        </div>
        <Person bind={bind} boxed />
        <Button size="lg" disabled={busy} className="h-13 w-full rounded-xl text-lg @md:col-span-2 @3xl:col-span-4">
          <CalendarCheckIcon />
          {busy ? 'Sending…' : 'Book Now'}
        </Button>
      </div>
    </form>
  );
}

export function TripQuote({
  trip,
  rules,
  start,
  min,
  city,
  people,
}: {
  trip: TripOption;
  rules: Rules;
  start: string;
  min: string;
  city: string;
  people: number;
}) {
  const [n, setN] = useState(people);
  const [date, setDate] = useState(start);
  const fits = sedanFits(n, trip.minSeats);
  const q = quote(rules, { price: trip.sedan, days: trip.days, people: n, date, minSeats: trip.minSeats });
  const shut = !runsOn(trip.months, date);
  return (
    <div className="flex flex-col gap-3 card p-3.5 md:gap-4 md:p-5 lg:sticky lg:top-24">
      {trip.sedan > 0 && (
        <div>
          <p>
            <b className="text-3xl">
              <Price now={trip.sedan} was={trip.was} />
            </b>{' '}
            per sedan
          </p>
          <p className="text-sm text-muted-foreground">For the whole trip, up to 4 travellers.</p>
        </div>
      )}
      <Field label="Travel date">
        <Input type="date" min={min} value={date} onChange={e => e.target.value && setDate(e.target.value)} />
      </Field>
      <Count name="people" label="Travellers" one="traveller" n={n} set={setN} max={50} />
      {shut && (
        <p className="rounded-xl bg-accent px-4 py-3">
          This road is usually open {monthRange(trip.months)}. Ask us for another route.
        </p>
      )}
      {trip.sedan > 0 && !fits && <p className="rounded-xl bg-accent px-4 py-3">{BIGGER}</p>}
      {trip.sedan > 0 && fits && q.seasonCost > 0 && (
        <dl className="flex flex-col gap-1 border-t border-border pt-3 text-md md:pt-4 md:text-base">
          {(
            [
              ['Sedan', q.tripCost],
              [q.seasonName, q.seasonCost],
            ] as [string, number][]
          ).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt>{k}</dt>
              <dd>{rs(v)}</dd>
            </div>
          ))}
          <div className="mt-1 flex justify-between gap-4 text-xl font-bold">
            <dt>Total</dt>
            <dd>{rs(q.total)}</dd>
          </div>
        </dl>
      )}
      <Button asChild size="lg" className="w-full no-underline">
        <a href={`/book?trip=${trip.slug}&date=${date}&people=${n}${city ? `&from=${city}` : ''}`}>Book Today</a>
      </Button>
      <p className="text-center text-sm text-muted-foreground">We share the final price on WhatsApp.</p>
    </div>
  );
}
