import 'server-only';
import { notFound, permanentRedirect } from 'next/navigation';
import { rows } from './db';

/** For an address that has no page: follow a saved redirect if there is one, otherwise show the 404 page. */
export async function gone(path: string): Promise<never> {
  const hit = (
    await rows<{ to_path: string }>('SELECT to_path FROM redirects WHERE from_path=?', [path.slice(0, 190)]).catch(
      () => [],
    )
  )[0];
  if (hit && hit.to_path !== path) permanentRedirect(hit.to_path);
  notFound();
}
