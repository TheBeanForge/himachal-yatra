'use server';
import { getCities, getRules, getSettings, getTours, getTrips } from '@/lib/content';
import { allow, clientIp } from '@/lib/auth';
import { addDays, isDate, rs, today } from '@/lib/format';
import { quote } from '@/lib/quote';
import { run } from '@/lib/db';
import { savePhoto } from '@/lib/upload';
export type FormState = { error?: string; done?: { title: string; total?: string; advance?: string; whatsapp?: string } };
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max);
/** Accepts 10-digit Indian numbers and international numbers with a + sign. */
const phone = (v: string) => { const p = v.replace(/[^\d+]/g, ''); const d = p.replace(/\D/g, ''); return p.startsWith('+') ? (d.length >= 10 && d.length <= 15 ? '+' + d : '') : /^(0|91)?[6-9]\d{9}$/.test(d) ? d.slice(-10) : ''; };
const BUSY = 'You have sent several requests. Please wait a few minutes, or call us.';

export async function sendRequest(_: FormState, f: FormData): Promise<FormState> {
  if (f.get('website')) return { done: { title: 'Got it. We are checking your dates.' } };
  const name = text(f, 'name', 100), mobile = phone(text(f, 'mobile', 25)), date = text(f, 'date', 10), note = text(f, 'note', 1000);
  const people = Math.max(1, Math.min(50, Number(f.get('people')) || 1)), days0 = Math.max(1, Math.min(30, Number(f.get('days')) || 1));
  if (name.length < 2) return { error: 'Please enter your name.' };
  if (!mobile) return { error: 'Please enter a valid 10-digit WhatsApp number.' };
  if (!isDate(date) || date < today() || date > addDays(today(), 730)) return { error: 'Please choose a leaving date from today onwards.' };
  const [trips, rules, cities, set] = await Promise.all([getTrips(), getRules(), getCities(), getSettings()]);
  const trip = trips.find(t => t.slug === f.get('trip')), days = trip?.days ?? days0, city = cities.find(c => c.id === Number(f.get('city')));
  const other = text(f, 'otherCity', 120);
  if (!city && !other) return { error: 'Please choose your pickup city, or type it.' };
  if (!(await allow('lead:' + (await clientIp()), 8))) return { error: BUSY };
  const q = quote(rules, { perPerson: trip?.perPerson ?? 0, days, people, date, cabId: Number(f.get('cab')) || null, minSeats: trip?.minSeats ?? 0 });
  const what = trip?.name ?? `Own plan, ${days} ${days === 1 ? 'day' : 'days'}`;
  const kind = (await getTours()).find(t => t.slug === text(f, 'tour', 160))?.name;
  await run("INSERT INTO booking_enquiries (package_id, trip_destination, pickup_location_id, pickup_custom, vehicle_id, customer_name, mobile, travelers, pickup_date, drop_date, estimated_price, package_cost, vehicle_cost, extra_charges, tax_amount, breakdown_json, notes, source, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'website','new')",
    [trip?.id ?? null, what, city?.id ?? null, city ? null : other, q.cab?.id ?? null, name, mobile, people, date, addDays(date, days - 1), q.total, q.tripCost, q.cabCost, q.seasonCost, q.tax, JSON.stringify(q), [kind && `Tour type: ${kind}`, note && `Guest: ${note}`].filter(Boolean).join('\n') || null]);
  const wa = (set.agency_whatsapp || '').replace(/\D/g, '');
  return { done: { title: 'Got it. We are checking your dates.', total: rs(q.total), advance: rs(q.advance), whatsapp: wa && !wa.endsWith('9876543210') ? `https://wa.me/${wa}?text=${encodeURIComponent(`Hi, I am ${name}. I just asked for ${what} from ${date} for ${people}. The website showed ${rs(q.total)}.`)}` : undefined } };
}
export async function askQuestion(_: FormState, f: FormData): Promise<FormState> {
  if (f.get('website')) return { done: { title: 'Thank you' } };
  const name = text(f, 'name', 100), mobile = phone(text(f, 'mobile', 25)), q = text(f, 'question', 1000);
  if (name.length < 2 || !mobile || q.length < 5) return { error: 'Please fill in your name, a valid WhatsApp number and your question.' };
  if (!(await allow('lead:' + (await clientIp()), 8))) return { error: BUSY };
  await run("INSERT INTO booking_enquiries (trip_destination, customer_name, mobile, notes, source, status) VALUES ('Question', ?, ?, ?, 'question', 'new')", [name, mobile, `Guest: ${q}`]);
  return { done: { title: 'Thank you. We will reply on WhatsApp.' } };
}
export async function sendStory(_: FormState, f: FormData): Promise<FormState> {
  if (f.get('website')) return { done: { title: 'Thank you' } };
  const name = text(f, 'name', 100), story = text(f, 'story', 1500), rating = Math.round(Number(f.get('rating')));
  if (name.length < 2 || story.length < 20) return { error: 'Please add your name and at least a sentence or two.' };
  if (!(rating >= 1 && rating <= 5)) return { error: 'Please choose a rating.' };
  if (!(await allow('story:' + (await clientIp()), 4, 60))) return { error: BUSY };
  let pic = ''; const file = f.get('photo');
  if (file instanceof File && file.size) { try { pic = await savePhoto(file, 'guest'); } catch (e) { return { error: e instanceof Error ? e.message : 'That photo could not be read.' }; } }
  await run("INSERT INTO reviews (name, city, route, rating, review_text, photo, status) VALUES (?,?,?,?,?,?,'pending')", [name, text(f, 'city', 80), text(f, 'trip', 120), rating, story, pic]);
  return { done: { title: 'Thank you. We read every story before it goes up.' } };
}
export async function subscribe(_: FormState, f: FormData): Promise<FormState> {
  const email = text(f, 'email', 190).toLowerCase();
  if (f.get('website')) return { done: { title: 'Thank you' } };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: 'Please enter a valid email.' };
  if (!(await allow('mail:' + (await clientIp()), 5))) return { error: BUSY };
  await run('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [email]);
  return { done: { title: 'You are on the list.' } };
}
