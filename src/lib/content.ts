import 'server-only';
import { cached } from './cache';
import { rows } from './db';
import { months } from './format';
import type { Rules } from './quote';

export type Pair = string[];
export type Trip = { id: number; slug: string; name: string; days: number; nights: number; perPerson: number; was: number; type: string; photo: string | null; places: string[]; summary: string; minSeats: number; months: number[]; itinerary: Pair[]; included: string; notIncluded: string; packing: string; faqs: Pair[]; dest: string; best: boolean; seoTitle: string; seoDescription: string; updated: string };
export type Tour = { id: number; slug: string; name: string; tagline: string; photo: string | null; people: number; trips: number[]; about: string; points: Pair[]; faqs: Pair[]; seoTitle: string; seoDescription: string; updated: string };
export type Place = { id: number; key: string; name: string; altitude: number | null; tagline: string; photo: string | null; about: string; highlights: Pair[]; seasons: Pair[]; roads: Pair[]; notes: Pair[]; seoTitle: string; seoDescription: string; updated: string };
export type CabRoute = { id: number; slug: string; name: string; from: string; to: string; km: string; duration: string; dest: string; about: string; stops: string; seoTitle: string; seoDescription: string; updated: string };
export type Guide = { id: number; slug: string; title: string; summary: string; photo: string | null; body: string; seoTitle: string; seoDescription: string; published: string; updated: string };
export type Road = { id: number; name: string; place: string; altitude: number | null; months: number[]; note: string; today: string };
export type Review = { id: number; name: string; city: string; route: string; rating: number; text: string; photo: string | null; date: string };
export type Vehicle = { id: number; name: string; seats: number; rate: number; was: number; bestFor: string; photo: string | null };
export type PageInfo = { path: string; name: string; title: string; description: string; body: string; updated: string };
type R = Record<string, any>;

const json = (v: unknown): Pair[] => { try { const x = JSON.parse(String(v || '[]')); return Array.isArray(x) ? x : []; } catch { return []; } };
const s = (v: unknown) => (v == null ? '' : String(v));

export const getSettings = cached('settings', async () => Object.fromEntries((await rows<R>('SELECT setting_key k, setting_value v FROM settings')).map(r => [r.k, s(r.v)])) as Record<string, string>);

export const getTrips = cached('trips', async (): Promise<Trip[]> => (await rows<R>("SELECT * FROM tour_packages WHERE status='active' AND slug IS NOT NULL ORDER BY sort_order, id")).map(p => ({
  id: p.id, slug: p.slug, name: s(p.package_name).replace(/ Tour$/i, ''), days: p.duration_days, nights: p.duration_nights || Math.max(0, p.duration_days - 1),
  perPerson: p.price_per_person ?? p.base_price_per_day * p.duration_days + (p.additional_charge_per_person || 0), was: p.old_price || 0, type: p.trip_type, photo: p.photo,
  places: s(p.description).split(/[•,]/).map(x => x.trim()).filter(Boolean), summary: s(p.summary), minSeats: p.min_seats, months: months(p.season_months), itinerary: json(p.itinerary), included: s(p.included), notIncluded: s(p.not_included), packing: s(p.packing), faqs: json(p.faqs), dest: s(p.destination_key), best: !!p.is_bestseller, seoTitle: s(p.seo_title), seoDescription: s(p.seo_description), updated: s(p.updated_at) })));

export const getTours = cached('tours', async (): Promise<Tour[]> => (await rows<R>('SELECT * FROM tour_types WHERE active=1 ORDER BY sort_order, id')).map(t => ({
  id: t.id, slug: t.slug, name: t.name, tagline: s(t.tagline), photo: t.photo, people: t.people || 4, trips: s(t.trip_ids).split(',').map(Number).filter(Boolean), about: s(t.about), points: json(t.points), faqs: json(t.faqs), seoTitle: s(t.seo_title), seoDescription: s(t.seo_description), updated: s(t.updated_at) })));

export const getPlaces = cached('places', async (): Promise<Place[]> => (await rows<R>('SELECT * FROM destinations WHERE active=1 AND show_page=1 ORDER BY sort_order, id')).map(d => ({
  id: d.id, key: d.dest_key, name: d.name, altitude: d.altitude_m, tagline: s(d.tagline), photo: d.photo, about: s(d.about), highlights: json(d.highlights), seasons: json(d.seasons), roads: json(d.roads_in), notes: json(d.notes), seoTitle: s(d.seo_title), seoDescription: s(d.seo_description), updated: s(d.updated_at) })));

export const getVehicles = cached('vehicles', async (): Promise<Vehicle[]> => (await rows<R>("SELECT * FROM vehicles WHERE status='active' AND daily_rate>0 ORDER BY sort_order, daily_rate, id")).map(v => ({ id: v.id, name: v.vehicle_name, seats: parseInt(v.seating_capacity) || 4, rate: v.daily_rate, was: v.old_rate || 0, bestFor: s(v.best_for), photo: v.photo })));

export const getCabRoutes = cached('cabroutes', async (): Promise<CabRoute[]> => (await rows<R>('SELECT * FROM routes WHERE active=1 AND slug IS NOT NULL ORDER BY sort_order, id')).map(r => { const [from, to = ''] = s(r.name).split(/ to /i); return { id: r.id, slug: r.slug, name: r.name, from, to, km: s(r.km), duration: s(r.duration).replace(/hrs?/, 'hours').replace('-', ' to ').replace('–', ' to '), dest: s(r.dest_key), about: s(r.about), stops: s(r.stops), seoTitle: s(r.seo_title), seoDescription: s(r.seo_description), updated: s(r.updated_at) }; }));

export const getGuides = cached('guides', async (): Promise<Guide[]> => (await rows<R>("SELECT * FROM guides WHERE status='published' ORDER BY published_at DESC, id DESC")).map(x => ({ id: x.id, slug: x.slug, title: x.title, summary: s(x.summary), photo: x.photo, body: s(x.body), seoTitle: s(x.seo_title), seoDescription: s(x.seo_description), published: s(x.published_at), updated: s(x.updated_at) })));

export const getRoads = cached('roads', async (): Promise<Road[]> => (await rows<R>('SELECT * FROM roads WHERE active=1 ORDER BY sort_order, id')).map(r => ({ id: r.id, name: r.name, place: s(r.place), altitude: r.altitude_m, months: months(r.open_months), note: s(r.note), today: r.today })));

export const getReviews = cached('reviews', async (): Promise<Review[]> => (await rows<R>("SELECT * FROM reviews WHERE status='approved' ORDER BY submitted_at DESC LIMIT 60")).map(r => ({ id: r.id, name: r.name, city: s(r.city), route: s(r.route), rating: r.rating, text: r.review_text, photo: r.photo || null, date: s(r.submitted_at) })));

export const getCities = cached('cities', async () => (await rows<R>('SELECT id, city FROM pickup_locations WHERE active=1 ORDER BY sort_order, city')).map(c => ({ id: c.id as number, name: s(c.city) })));

export const getGallery = cached('gallery', async (dest: string) => (await rows<R>('SELECT id, filename, caption FROM photos WHERE destination=? ORDER BY sort_order, id DESC LIMIT 12', [dest])).map(p => ({ id: p.id as number, photo: s(p.filename), caption: s(p.caption) })));

export const getPages = cached('pages', async (): Promise<PageInfo[]> => (await rows<R>('SELECT * FROM site_pages ORDER BY sort_order')).map(p => ({ path: p.path, name: p.name, title: s(p.seo_title), description: s(p.seo_description), body: s(p.body), updated: s(p.updated_at) })));

export const getRules = cached('rules', async (): Promise<Rules> => {
  const [v, taxes, seasons, set] = await Promise.all([
    rows<R>("SELECT id, vehicle_name, seating_capacity, daily_rate FROM vehicles WHERE status='active' AND daily_rate>0"),
    rows<R>('SELECT name, type, value, apply_on FROM taxes_fees WHERE active=1 ORDER BY sort_order, id'),
    rows<R>('SELECT name, start_date, end_date, surcharge_pct FROM seasonal_pricing WHERE active=1'),
    rows<R>("SELECT setting_value v FROM settings WHERE setting_key='advance_percent'")]);
  return { cabs: v.map(x => ({ id: x.id, name: x.vehicle_name, seats: parseInt(x.seating_capacity) || 4, rate: x.daily_rate })), taxes: taxes as Rules['taxes'], seasons: seasons as Rules['seasons'], advancePct: Math.max(5, Math.min(100, Number(set[0]?.v) || 25)) };
});

export const isPlaceholderPhone = (p: string) => p.replace(/\D/g, '').endsWith('9876543210');
