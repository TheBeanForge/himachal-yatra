import type { MetadataRoute } from 'next';
import { getCabRoutes, getGuides, getPages, getPlaces, getTours, getTrips } from '@/lib/content';
import { photo } from '@/lib/format';
import { abs } from '@/lib/seo';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, trips, places, routes, guides, tours] = await Promise.all([getPages(), getTrips(), getPlaces(), getCabRoutes(), getGuides(), getTours()]);
  const row = (path: string, updated: string, img?: string | null) => ({ url: abs(path), ...(updated ? { lastModified: updated.slice(0, 10) } : {}), ...(img ? { images: [abs(photo(img))] } : {}) });
  return [...pages.map(p => row(p.path, p.updated)), ...trips.map(t => row(`/trips/${t.slug}`, t.updated, t.photo)), ...tours.map(t => row(`/tours/${t.slug}`, t.updated, t.photo)), ...places.map(p => row(`/destinations/${p.key}`, p.updated, p.photo)), ...routes.map(r => row(`/cabs/${r.slug}`, r.updated)), ...guides.map(g => row(`/guides/${g.slug}`, g.updated, g.photo))];
}
