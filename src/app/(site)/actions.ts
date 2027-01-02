'use server';
import { getCities, getRules, getSpecials, getTrips } from '@/lib/content';
import { allow, clientIp } from '@/lib/auth';
import { getContact } from '@/lib/contact';
import { addDays, clock, count, enquiryNo, isDate, nice, rs, timeNow, today, waHref } from '@/lib/format';
import { quote, sedanFits } from '@/lib/quote';
import { rows, run } from '@/lib/db';

export type FormState = { error?: string; done?: { title: string; number?: string; whatsapp?: string } };

const text = (f: FormData, k: string, max: number) =>
  String(f.get(k) ?? '')
    .trim()
    .slice(0, max);

/** Accepts 10-digit Indian numbers and international numbers with a + sign. */
const phone = (v: string) => {
  const p = v.replace(/[^\d+]/g, '');
  const d = p.replace(/\D/g, '');
  return /^(0|91)?[6-9]\d{9}$/.test(d)
    ? d.slice(-10)
    : p.startsWith('+') && !p.startsWith('+91') && d.length >= 10 && d.length <= 15
      ? '+' + d
      : '';
};

const BUSY = 'You have sent several requests. Please wait a few minutes, or call us.';

/** Limits each mobile number. The limit per address is high, because one mobile network can put many guests behind one address. */
const room = async (mobile: string) =>
  (await allow('lead-ip:' + (await clientIp()), 150)) && allow('lead:' + mobile, 8);

/** If saving fails, the form keeps its answers and the guest can still reach the office. */
async function safely(work: () => Promise<FormState>): Promise<FormState> {
  try {
    return await work();
  } catch (e) {
    console.error('Request not saved:', (e as { code?: string })?.code ?? (e as Error)?.name);
    return {
      error: 'We could not save your request. Please try again in a minute, or call us or send a WhatsApp message.',
    };
  }
}

const SENT = 'Your enquiry has been submitted';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Name and numbers, checked the same way on every form. */
function person(f: FormData): { error: string } | { name: string; mobile: string; whatsapp: string | null } {
  const name = text(f, 'name', 100);
  const mobile = phone(text(f, 'mobile', 25));
  const other = text(f, 'whatsapp', 25);
  const whatsapp = other ? phone(other) : null;
  if (name.length < 2) return { error: 'Please enter your name.' };
  if (!mobile) return { error: 'Please enter a valid 10-digit mobile number.' };
  if (whatsapp === '') return { error: 'Please check the WhatsApp number.' };
  return { name, mobile, whatsapp };
}

/** Saves the enquiry for the admin. The same request sent again within ten minutes updates the first one, until the office opens it. */
async function saveLead(d: Record<string, string | number | null>): Promise<string> {
  const same = await rows<{ id: number; y: number }>(
    "SELECT id, YEAR(created_at) y FROM booking_enquiries WHERE mobile=? AND trip_destination=? AND pickup_date=? AND deleted_at IS NULL AND status='new' AND is_read=0 AND created_at > NOW() - INTERVAL 10 MINUTE ORDER BY id DESC LIMIT 1",
    [d.mobile, d.trip_destination, d.pickup_date],
  );
  const ks = Object.keys(d);
  if (same[0]) {
    await run(`UPDATE booking_enquiries SET ${ks.map(k => `${k}=?`).join(', ')} WHERE id=?`, [
      ...ks.map(k => d[k]),
      same[0].id,
    ]);
    return enquiryNo(same[0].id, same[0].y);
  }
  const { insertId } = await run(
    `INSERT INTO booking_enquiries (${ks.join(', ')}, status) VALUES (${ks.map(() => '?').join(', ')}, 'new')`,
    ks.map(k => d[k]),
  );
  return enquiryNo(
    insertId,
    (await rows<{ y: number }>('SELECT YEAR(created_at) y FROM booking_enquiries WHERE id=?', [insertId]))[0].y,
  );
}

const sent = async (number: string, lines: string[]): Promise<FormState> => {
  const { wa } = await getContact();
  return {
    done: {
      title: SENT,
      number,
      whatsapp: wa
        ? waHref(wa, [`Hi Himachal Safar, my enquiry number is ${number}.`, ...lines].join('\n'))
        : undefined,
    },
  };
};

export async function sendRequest(_: FormState, f: FormData): Promise<FormState> {
  return safely(() => saveTrip(f));
}

export async function sendCab(_: FormState, f: FormData): Promise<FormState> {
  return safely(() => saveCab(f));
}

export async function askQuestion(_: FormState, f: FormData): Promise<FormState> {
  return safely(() => saveQuestion(f));
}

async function saveTrip(f: FormData): Promise<FormState> {
  if (f.get('website')) return { done: { title: SENT } };
  const p = person(f);
  const date = text(f, 'date', 10);
  const note = text(f, 'note', 1000);
  const email = text(f, 'email', 190).toLowerCase();
  const other = text(f, 'otherCity', 120);
  if ('error' in p) return p;
  if (email && !EMAIL.test(email)) return { error: 'Please check the email, or leave it empty.' };
  if (!isDate(date) || date < today() || date > addDays(today(), 730))
    return { error: 'Please choose a travel date from today, up to two years ahead.' };
  const people = count(f.get('people'), 50, 1);
  const [trips, rules, cities, specials] = await Promise.all([getTrips(), getRules(), getCities(), getSpecials()]);
  const wanted = text(f, 'trip', 160);
  const trip = trips.find(t => t.slug === wanted);
  const special = specials.find(t => `special:${t.slug}` === wanted);
  const city = cities.find(c => c.id === Number(f.get('city')));
  if (wanted && !trip && !special) return { error: 'That tour is no longer available. Please choose another one.' };
  const pack = special?.packs.find(x => x.key === text(f, 'pack', 100));
  if (special?.packs.length && !pack) return { error: 'Please choose your package.' };
  // The short form does not ask for the starting city.
  if (f.has('city') && !city && !other) return { error: 'Please choose your starting city, or type it.' };
  if (!(await room(p.mobile))) return { error: BUSY };
  // The price always comes from the database, never from the form.
  const days = trip?.days ?? (f.has('days') ? count(f.get('days'), 30, 1) : 0);
  const q = quote(rules, { price: trip?.sedan ?? 0, days, people, date, minSeats: trip?.minSeats ?? 0 });
  // No estimate is saved for special packages, for groups that need a bigger cab, or until the office sets a price.
  const known = !special && days > 0 && (!trip || (trip.sedan > 0 && sedanFits(people, trip.minSeats)));
  // A special package with fixed prices: the price for one person, times the travellers.
  const fixed = pack ? pack.price * people : 0;
  const what =
    trip?.name ??
    `${special?.name ?? 'Own plan'}${pack ? `, ${pack.name}` : ''}${days ? `, ${days} ${days === 1 ? 'day' : 'days'}` : ''}`;
  const from = city?.name ?? other;
  const number = await saveLead({
    package_id: trip?.id ?? null,
    trip_destination: what,
    pickup_location_id: city?.id ?? null,
    pickup_custom: city ? null : other || null,
    vehicle_id: special ? null : (q.cab?.id ?? null),
    customer_name: p.name,
    mobile: p.mobile,
    whatsapp: p.whatsapp,
    email: email || null,
    travelers: people,
    pickup_date: date,
    drop_date: days > 0 ? addDays(date, days - 1) : null,
    // Always written, so a repeated request never keeps the price of the first one.
    estimated_price: known ? q.total : fixed || null,
    package_cost: known ? q.tripCost : fixed,
    vehicle_cost: known ? q.cabCost : 0,
    extra_charges: known ? q.seasonCost : 0,
    tax_amount: known ? q.tax : 0,
    breakdown_json: known ? JSON.stringify(q) : fixed ? JSON.stringify({ total: fixed }) : null,
    notes: note ? `Guest: ${note}` : null,
    source: 'website',
  });
  return sent(number, [
    `Name: ${p.name}`,
    `Tour: ${what}`,
    ...(from ? [`From: ${from}`] : []),
    `Travel date: ${nice(date)}`,
    `Travellers: ${people}`,
    ...(pack ? [`Price: ${rs(pack.price)} per person, ${rs(fixed)} in total`] : []),
    ...(note ? [`Note: ${note}`] : []),
  ]);
}

/** One way and round trip cabs. The office shares the fare, so none is saved. */
async function saveCab(f: FormData): Promise<FormState> {
  if (f.get('website')) return { done: { title: SENT } };
  const place = (k: string, o: string) => {
    const v = text(f, k, 80);
    return v === 'other' ? text(f, o, 80) : v;
  };
  const p = person(f);
  const from = place('from', 'otherFrom');
  const to = place('to', 'otherTo');
  const date = text(f, 'date', 10);
  const time = text(f, 'time', 5);
  const round = f.get('way') === 'round';
  const back = round ? text(f, 'back', 10) : '';
  if (!from || !to) return { error: 'Please choose where the ride starts and ends.' };
  if (from.toLowerCase() === to.toLowerCase()) return { error: 'The pickup and drop places should be different.' };
  if (!isDate(date) || date < today() || date > addDays(today(), 730))
    return { error: 'Please choose a pickup date from today, up to two years ahead.' };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return { error: 'Please choose a pickup time.' };
  if (date === today() && time <= timeNow())
    return { error: 'That pickup time has passed. Please choose a later time.' };
  if (round && (!isDate(back) || back < date || back > addDays(date, 60)))
    return { error: 'Please choose a return date after the pickup date.' };
  if ('error' in p) return p;
  if (!(await room(p.mobile))) return { error: BUSY };
  const [cities, rules] = await Promise.all([getCities(), getRules()]);
  const city = cities.find(c => c.name === from);
  const cab = rules.cabs.find(c => c.id === Number(f.get('cab')));
  const what = `Cab: ${from} to ${to}, ${round ? 'round trip' : 'one way'}`;
  const number = await saveLead({
    trip_destination: what,
    pickup_location_id: city?.id ?? null,
    pickup_custom: city ? null : from,
    vehicle_id: cab?.id ?? null,
    customer_name: p.name,
    mobile: p.mobile,
    whatsapp: p.whatsapp,
    pickup_date: date,
    pickup_time: time,
    drop_date: back || null,
    source: 'cab',
  });
  return sent(number, [
    `Name: ${p.name}`,
    what,
    `Pickup: ${nice(date)}, ${clock(time)}`,
    ...(back ? [`Return: ${nice(back)}`] : []),
    `Car: ${cab?.name ?? 'please suggest one'}`,
  ]);
}

async function saveQuestion(f: FormData): Promise<FormState> {
  if (f.get('website')) return { done: { title: 'Thank you' } };
  const name = text(f, 'name', 100);
  const mobile = phone(text(f, 'mobile', 25));
  const q = text(f, 'question', 1000);
  if (name.length < 2 || !mobile || q.length < 5)
    return { error: 'Please fill in your name, a valid WhatsApp number and your question.' };
  if (!(await room(mobile))) return { error: BUSY };
  await run(
    "INSERT INTO booking_enquiries (trip_destination, customer_name, mobile, notes, source, status) VALUES ('Question', ?, ?, ?, 'question', 'new')",
    [name, mobile, `Guest: ${q}`],
  );
  return { done: { title: 'Thank you. We will reply on WhatsApp.' } };
}
