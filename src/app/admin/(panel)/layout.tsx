import { Nav, Side } from '@/components/admin';
import { can, requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { logout } from '../actions';
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await requireUser(), [n] = await rows<{ e: number; r: number }>("SELECT (SELECT COUNT(*) FROM booking_enquiries WHERE is_read=0 AND deleted_at IS NULL) e, (SELECT COUNT(*) FROM reviews WHERE status='pending') r");
  const items: ([string, string, number?] | string)[] = can(u, 'admin') ? ['Every day', ['enquiries', 'Enquiries', n.e], ['roads', 'Roads'], ['reviews', 'Reviews', n.r], 'What you sell', ['trips', 'Trips'], ['tours', 'Tour types'], ['cabs', 'Cabs'], ['cab-routes', 'Cab routes'], ['seasons', 'Busy dates'], ['taxes', 'Taxes'], ['cities', 'Pickup cities'], 'Website', ['places', 'Places'], ['guides', 'Guides'], ['photos', 'Photos'], ['pages', 'Pages'], ['seo', 'Google'], ['redirects', 'Redirects'], ['subscribers', 'Email list'], 'Office', ['settings', 'Settings'], ['team', 'Team'], ['activity', 'Activity']] : [['enquiries', 'Enquiries', n.e], ['roads', 'Roads'], ['team', 'My password']];
  return <div className="adm"><aside><Side brand="Himachal Safar"><Nav items={items} /><p>{u.name}</p><a href="/" target="_blank">Open website</a><form action={logout}><button>Log out</button></form></Side></aside><main>{children}</main></div>;
}
