import type { MetadataRoute } from 'next';
import { getPages, getTrips } from '@/lib/content';
import { photo } from '@/lib/format';
import { abs } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, trips] = await Promise.all([getPages(), getTrips()]);
  const row = (path: string, updated: string, img?: string | null) => ({
    url: abs(path),
    ...(updated ? { lastModified: updated.slice(0, 10) } : {}),
    ...(img ? { images: [abs(photo(img))] } : {}),
  });
  return [...pages.map(p => row(p.path, p.updated)), ...trips.map(t => row(`/trips/${t.slug}`, t.updated, t.photo))];
}
