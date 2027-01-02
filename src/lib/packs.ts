import { photo } from './format.ts';

/** One way to book a special package, such as Budget or Premium. The price is fixed, for one person. */
export type Pack = { key: string; name: string; text: string; price: number; tag: string };

/** Reads the rows written in the admin: name, what you get, price, small label. A row without a price is left out. */
export const packs = (rows: string[][]): Pack[] =>
  rows
    .map(([name = '', text = '', price = '', tag = '']) => ({
      key: name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
      name,
      text,
      price: Number(price.replace(/[^\d.]/g, '')) || 0,
      tag,
    }))
    .filter((p, i, all) => p.key && p.price > 0 && all.findIndex(x => x.key === p.key) === i);

/** The package chosen in a link, otherwise Standard, otherwise the first one. */
export const startPack = (list: Pack[], key?: string | null) =>
  list.find(p => p.key === key) ?? list.find(p => p.key.startsWith('standard')) ?? list[0];

/** This photo also has a wide copy, with free space on the left for the words. */
export const WIDE = 'site:group-tour.webp';
/** Photos of people under an open sky, made for the poster look. */
export const isPeople = (p: string | null) => /^site:(group-tour|tour-\w+)\.webp$/.test(p ?? '');
export const posterPhoto = (p: string | null) => (p === WIDE ? '/assets/photos/group-wide.webp' : photo(p));

/** Keeps what belongs to one package. "Premium Package: Spa hotel" shows only on Premium, without the name in front. */
export const forPack = (list: string[], on: Pack, all: Pack[]): string[] =>
  list.flatMap(line => {
    const owner = all.find(p => line.toLowerCase().startsWith(p.name.toLowerCase() + ':'));
    if (!owner) return [line];
    return owner.key === on.key ? [line.slice(owner.name.length + 1).trim()] : [];
  });

/** The sights of a place, written with a dot between them or one per line. */
export const points = (text: string) =>
  text
    .split(/[•\n]/)
    .map(x => x.trim())
    .filter(Boolean);

/** Routes over high passes or far valleys, where the page shows a note about the road. */
export const highRoad = (t: { name: string; places: string[] }) =>
  /spiti|chandratal|baralacha|shinkula|rohtang|chitkul|sangla|jalori|\bpass\b/i.test([t.name, ...t.places].join(' '));
