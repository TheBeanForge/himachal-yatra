import 'server-only';
import { cached } from './cache';
import { rows } from './db';
import { months } from './format';
import { packs, type Pack } from './packs';
import { PAGES } from './sections';
import type { Rules } from './quote';

export type Pair = string[];

export type Trip = {
  id: number;
  slug: string;
  name: string;
  days: number;
  nights: number;
  sedan: number;
  pickup: string;
  was: number;
  type: string;
  photo: string | null;
  places: string[];
  summary: string;
  minSeats: number;
  months: number[];
  itinerary: Pair[];
  included: string;
  notIncluded: string;
  packing: string;
  faqs: Pair[];
  dest: string;
  seoTitle: string;
  seoDescription: string;
  updated: string;
};

export type Special = {
  id: number;
  slug: string;
  name: string;
  places: string[];
  more: string;
  photo: string | null;
  people: number;
  packs: Pack[];
  itinerary: Pair[];
  stay: Pair[];
  included: string;
  notIncluded: string;
  packing: string;
  info: string;
  updated: string;
};

export type Review = {
  id: number;
  name: string;
  city: string;
  route: string;
  rating: number;
  text: string;
};

export type Vehicle = {
  id: number;
  name: string;
  seats: number;
};

export type PageInfo = {
  path: string;
  name: string;
  title: string;
  description: string;
  body: string;
  updated: string;
};

type R = Record<string, any>;

const json = (v: unknown): Pair[] => {
  try {
    const x = JSON.parse(String(v || '[]'));
    return Array.isArray(x) ? x : [];
  } catch {
    return [];
  }
};

const s = (v: unknown) => (v == null ? '' : String(v));

export const getSettings = cached(
  'settings',
  async () =>
    Object.fromEntries(
      (await rows<R>('SELECT setting_key k, setting_value v FROM settings')).map(r => [r.k, s(r.v)]),
    ) as Record<string, string>,
);

export const getTrips = cached('trips', async (): Promise<Trip[]> =>
  (await rows<R>("SELECT * FROM tour_packages WHERE status='active' AND slug IS NOT NULL ORDER BY sort_order, id")).map(
    p => ({
      id: p.id,
      slug: p.slug,
      name: s(p.package_name).replace(/ Tour$/i, ''),
      days: p.duration_days,
      nights: p.duration_nights || Math.max(0, p.duration_days - 1),
      sedan: p.price_sedan || 0,
      pickup: s(p.pickup),
      was: p.old_price || 0,
      type: p.trip_type,
      photo: p.photo,
      places: s(p.description)
        .split(/[•,]/)
        .map(x => x.trim())
        .filter(Boolean),
      summary: s(p.summary),
      minSeats: p.min_seats,
      months: months(p.season_months),
      itinerary: json(p.itinerary),
      included: s(p.included),
      notIncluded: s(p.not_included),
      packing: s(p.packing),
      faqs: json(p.faqs),
      dest: s(p.destination_key),
      seoTitle: s(p.seo_title),
      seoDescription: s(p.seo_description),
      updated: s(p.updated_at),
    }),
  ),
);

/** Packages for a kind of traveller, such as students or couples. Without fixed prices, the office agrees the price. */
export const getSpecials = cached('specials', async (): Promise<Special[]> =>
  (await rows<R>('SELECT * FROM tour_types WHERE active=1 ORDER BY sort_order, id')).map(t => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    places: s(t.tagline)
      .split('•')
      .map(x => x.trim())
      .filter(Boolean),
    more: s(t.about),
    photo: t.photo,
    people: t.people || 4,
    packs: packs(json(t.packs)),
    itinerary: json(t.itinerary),
    stay: json(t.stay),
    included: s(t.included),
    notIncluded: s(t.not_included),
    packing: s(t.packing),
    info: s(t.info),
    updated: s(t.updated_at),
  })),
);

export const getVehicles = cached('vehicles', async (): Promise<Vehicle[]> =>
  (
    await rows<R>("SELECT * FROM vehicles WHERE status='active' AND daily_rate>0 ORDER BY sort_order, daily_rate, id")
  ).map(v => ({
    id: v.id,
    name: v.vehicle_name,
    seats: parseInt(v.seating_capacity) || 4,
  })),
);

export const getReviews = cached('reviews', async (): Promise<Review[]> =>
  (await rows<R>("SELECT * FROM reviews WHERE status='approved' ORDER BY submitted_at DESC LIMIT 60")).map(r => ({
    id: r.id,
    name: r.name,
    city: s(r.city),
    route: s(r.route),
    rating: r.rating,
    text: r.review_text,
  })),
);

export const getCities = cached('cities', async () =>
  (await rows<R>('SELECT id, city FROM pickup_locations WHERE active=1 ORDER BY sort_order, city')).map(c => ({
    id: c.id as number,
    name: s(c.city),
  })),
);

export const getGallery = cached('gallery', async (dest: string) =>
  (
    await rows<R>(
      'SELECT id, filename, caption FROM photos WHERE destination=? ORDER BY sort_order, id DESC LIMIT 12',
      [dest],
    )
  ).map(p => ({ id: p.id as number, photo: s(p.filename), caption: s(p.caption) })),
);

export const getPages = cached('pages', async (): Promise<PageInfo[]> =>
  (await rows<R>('SELECT * FROM site_pages ORDER BY sort_order'))
    .filter(p => PAGES.includes(p.path))
    .map(p => ({
      path: p.path,
      name: p.name,
      title: s(p.seo_title),
      description: s(p.seo_description),
      body: s(p.body),
      updated: s(p.updated_at),
    })),
);

export const getRules = cached('rules', async (): Promise<Rules> => {
  const [v, taxes, seasons] = await Promise.all([
    rows<R>(
      "SELECT id, vehicle_name, seating_capacity, daily_rate FROM vehicles WHERE status='active' AND daily_rate>0",
    ),
    rows<R>('SELECT name, type, value, apply_on FROM taxes_fees WHERE active=1 ORDER BY sort_order, id'),
    rows<R>('SELECT name, start_date, end_date, surcharge_pct FROM seasonal_pricing WHERE active=1'),
  ]);
  return {
    cabs: v.map(x => ({
      id: x.id,
      name: x.vehicle_name,
      seats: parseInt(x.seating_capacity) || 4,
      rate: x.daily_rate,
    })),
    taxes: taxes as Rules['taxes'],
    seasons: seasons as Rules['seasons'],
  };
});

/** Google Analytics and Ads codes. Empty unless TRACKING is on, so test copies of the site are not counted. */
export async function getTracking() {
  if (process.env.TRACKING !== 'on') return { ids: [], ads: '' };
  const set = await getSettings();
  return { ids: [set.ga4_id, set.ads_id].filter(id => /^[A-Z0-9-]+$/i.test(id || '')), ads: set.ads_conversion || '' };
}

export const isPlaceholderPhone = (p: string) => p.replace(/\D/g, '').endsWith('9876543210');

/** Every place that has a trip, for the search and the filters. */
export const getDestinations = cached('destinations', async (): Promise<[string, string][]> =>
  (
    await rows<R>(
      "SELECT DISTINCT d.dest_key k, d.name, d.sort_order FROM destinations d JOIN tour_packages t ON t.destination_key=d.dest_key AND t.status='active' WHERE d.active=1 ORDER BY d.sort_order, d.name",
    )
  ).map(d => [d.k, s(d.name)]),
);

export const visits = (t: Trip, key: string, name: string) => {
  const w = name.split(' ')[0].toLowerCase();
  return t.dest === key || t.places.some(p => p.toLowerCase().includes(w));
};

/** The place circles on the home page: places with a photo and at least one package. */
export const getCircles = async () => {
  const trips = await getTrips();
  return (await photoPlaces()).filter(p =>
    trips.some(t => visits(t, p.key, p.name) || t.name.toLowerCase().includes(p.name.toLowerCase())),
  );
};

const photoPlaces = cached('circles', async () =>
  (
    await rows<R>("SELECT dest_key, name, photo FROM destinations WHERE active=1 AND photo<>'' ORDER BY sort_order, id")
  ).map(d => ({ key: s(d.dest_key), name: s(d.name), photo: s(d.photo) })),
);

/** Pickup and drop choices for cabs: the pickup cities, then the places we drive to. */
export const cabPlaces = async () => [
  ...new Set([...(await getCities()).map(c => c.name), ...(await getDestinations()).map(d => d[1])]),
];
