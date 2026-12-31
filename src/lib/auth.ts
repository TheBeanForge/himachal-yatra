import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { rows, run } from './db';

export type Role = 'staff' | 'admin' | 'superadmin';
export type User = { id: number; username: string; name: string; role: Role };
const COOKIE = 'hs_admin';
const HOURS = 12;
const RANK: Record<Role, number> = { staff: 1, admin: 2, superadmin: 3 };
const hash = (t: string) => createHash('sha256').update(t).digest('hex');

export async function startSession(userId: number) {
  const token = randomBytes(32).toString('base64url');
  await run('DELETE FROM admin_sessions WHERE expires_at < NOW()');
  await run('INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (?, ?, NOW() + INTERVAL ? HOUR)', [
    hash(token),
    userId,
    HOURS,
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: (process.env.SITE_URL || '').startsWith('https'),
    path: '/',
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) await run('DELETE FROM admin_sessions WHERE token_hash=?', [hash(t)]);
  c.delete(COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  return (
    (
      await rows<User>(
        'SELECT u.id, u.username, u.full_name name, u.role FROM admin_sessions s JOIN admin_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at > NOW()',
        [hash(t)],
      )
    )[0] ?? null
  );
});

export const can = (u: User, role: Role) => RANK[u.role] >= RANK[role];

/** Every admin page and every admin action starts with this. */
export async function requireUser(role: Role = 'staff'): Promise<User> {
  const u = await currentUser();
  if (!u) redirect('/admin/login');
  if (!can(u, role)) redirect('/admin/enquiries');
  return u;
}

export async function clientIp() {
  const h = await headers();
  return (h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0] || 'local').trim().slice(0, 45);
}

export async function log(u: User | null, action: string, details = '') {
  await run('INSERT INTO audit_log (user_id, username, action, details, ip_address) VALUES (?,?,?,?,?)', [
    u?.id ?? null,
    u?.username ?? null,
    action.slice(0, 50),
    details.slice(0, 1000),
    await clientIp(),
  ]);
}

/** True when there is still room. Counts this attempt. */
export async function allow(bucket: string, max: number, minutes = 15) {
  const b = bucket.slice(0, 120);
  await run('DELETE FROM rate_events WHERE created_at < NOW() - INTERVAL 1 DAY');
  const [{ n }] = await rows<{ n: number }>(
    'SELECT COUNT(*) n FROM rate_events WHERE bucket=? AND created_at > NOW() - INTERVAL ? MINUTE',
    [b, minutes],
  );
  if (n >= max) return false;
  await run('INSERT INTO rate_events (bucket) VALUES (?)', [b]);
  return true;
}
