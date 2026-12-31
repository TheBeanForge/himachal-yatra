'use server';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { allow, can, clientIp, endSession, log, requireUser, startSession, currentUser } from '@/lib/auth';
import { clearContent } from '@/lib/cache';
import { rows, run } from '@/lib/db';
import { isDate, slugify } from '@/lib/format';
import { section, STATUS, type Field } from '@/lib/sections';
import { savePhoto, uploadDir } from '@/lib/upload';

export type State = { error?: string; ok?: string };

const val = (f: FormData, k: string, max = 5000) =>
  String(f.get(k) ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, max);

const msg = (e: unknown) =>
  (e as { code?: string })?.code === 'ER_DUP_ENTRY'
    ? 'That name or web address is already used.'
    : e instanceof Error && !('code' in e)
      ? e.message
      : 'It could not be saved. Please check the fields.';

const fresh = () => {
  clearContent();
  revalidatePath('/', 'layout');
};

const DUMMY = bcrypt.hashSync('not-a-real-password', 12);

export async function login(_: State, f: FormData): Promise<State> {
  const u = val(f, 'username', 50);
  const p = String(f.get('password') ?? '').slice(0, 200);
  const ip = await clientIp();
  if (!(await allow(`login:${ip}`, 20)) || !(await allow(`login:${ip}:${u.toLowerCase()}`, 5)))
    return { error: 'Too many tries. Please wait 15 minutes.' };
  const row = (
    await rows<{ id: number; password_hash: string }>('SELECT id, password_hash FROM admin_users WHERE username=?', [u])
  )[0];
  const good = await bcrypt.compare(p, row?.password_hash ?? DUMMY);
  if (!row || !good) {
    await log(null, 'login_failed', u);
    return { error: 'That username or password is not right.' };
  }
  await startSession(row.id);
  await run('DELETE FROM rate_events WHERE bucket=?', [`login:${ip}:${u.toLowerCase()}`.slice(0, 120)]);
  await run("INSERT INTO audit_log (user_id, username, action, ip_address) VALUES (?,?,'login',?)", [row.id, u, ip]);
  redirect('/admin/enquiries');
}

export async function logout() {
  const u = await currentUser();
  if (u) await log(u, 'logout');
  await endSession();
  redirect('/admin/login');
}

function read(fd: Field, f: FormData): string | number | null {
  const v = val(
    f,
    fd.key,
    fd.type === 'pairs' ? 60000 : fd.max && !['number', 'money'].includes(fd.type) ? fd.max : 60000,
  );
  if (fd.type === 'check') return f.get(fd.key) ? 1 : 0;
  if (fd.required && !v) throw new Error(`Please fill in: ${fd.label}.`);
  if (fd.type === 'number' || fd.type === 'money') {
    if (!v) return 0;
    const n = Number(v);
    if (!Number.isFinite(n) || n < (fd.min ?? 0) || n > (fd.max ?? 1e7)) throw new Error(`Please check: ${fd.label}.`);
    return n;
  }
  if (fd.type === 'date') {
    if (!isDate(v)) throw new Error(`Please choose a date for: ${fd.label}.`);
    return v;
  }
  if (fd.type === 'select' && fd.options && !fd.options.some(o => o[0] === v))
    throw new Error(`Please choose: ${fd.label}.`);
  if (fd.type === 'months')
    return f
      .getAll(fd.key)
      .map(Number)
      .filter(n => n >= 1 && n <= 12)
      .sort((a, b) => a - b)
      .join(',');
  if (fd.type === 'pairs') {
    let a: unknown;
    try {
      a = JSON.parse(v || '[]');
    } catch {
      a = [];
    }
    return JSON.stringify(
      (Array.isArray(a) ? a : [])
        .slice(0, 60)
        .map(r => (Array.isArray(r) ? r : []).slice(0, fd.cols!.length).map(x => String(x ?? '').trim()))
        .filter(r => r[0]),
    );
  }
  if (fd.type === 'photo') return !v ? '' : /^(site:)?[\w][\w .()-]*$/.test(v) && !v.includes('..') ? v : '';
  return v;
}

async function addRedirect(from: string, to: string) {
  await run('DELETE FROM redirects WHERE from_path=?', [to]);
  await run('UPDATE redirects SET to_path=? WHERE to_path=?', [to, from]);
  await run('INSERT INTO redirects (from_path, to_path) VALUES (?,?) ON DUPLICATE KEY UPDATE to_path=VALUES(to_path)', [
    from,
    to,
  ]);
}

export async function saveItem(key: string, id: number, _: State, f: FormData): Promise<State> {
  const s = section(key);
  if (!s) return { error: 'Unknown section.' };
  const u = await requireUser(s.role);
  if (!id && s.add === false) return { error: 'You cannot add here.' };
  let newId = id;
  try {
    const old = id ? (await rows<Record<string, any>>(`SELECT * FROM \`${s.table}\` WHERE id=?`, [id]))[0] : null;
    if (id && !old) return { error: 'This was deleted by someone else.' };
    const data: Record<string, string | number | null> = {};
    for (const fd of s.fields) {
      if (fd.type === 'readonly' || (fd.only && !fd.only.includes(old?.path))) continue;
      data[fd.key] = read(fd, f);
      if (fd.type === 'slug') {
        data[fd.key] = slugify(String(data[fd.key] || val(f, fd.from!))).slice(0, fd.max);
        if (!data[fd.key]) throw new Error('Please add a web address in English letters.');
      }
    }
    if (key === 'seasons' && String(data.end_date) < String(data.start_date))
      throw new Error('The end date is before the start date.');
    if (key === 'cabs' && !(parseInt(String(data.seating_capacity)) > 0))
      throw new Error('Seats should start with a number, like 7+1.');
    const cut = Number(data.old_price ?? data.old_rate ?? 0);
    const sell = Number(data.price_sedan ?? data.daily_rate ?? 0);
    if (cut > 0 && cut <= sell)
      throw new Error('The old price should be higher than the price now. Leave it 0 to hide it.');
    if (key === 'trips' && !data.duration_nights) data.duration_nights = Math.max(0, Number(data.duration_days) - 1);
    if (key === 'redirects') {
      const from =
        '/' +
        String(data.from_path)
          .replace(/^https?:\/\/[^/]+/, '')
          .replace(/^\/+|\/+$/g, '');
      const to = String(data.to_path);
      if (!/^\/(?!\/)/.test(to)) throw new Error('The new address should start with one /');
      if (from === to || from === '/') throw new Error('Please check both addresses.');
      data.from_path = from;
    }
    const ks = Object.keys(data);
    const vs = ks.map(k => data[k]);
    if (id) await run(`UPDATE \`${s.table}\` SET ${ks.map(k => `\`${k}\`=?`).join(', ')} WHERE id=?`, [...vs, id]);
    else
      newId = (
        await run(
          `INSERT INTO \`${s.table}\` (${ks.map(k => `\`${k}\``).join(', ')}) VALUES (${ks.map(() => '?').join(', ')})`,
          vs,
        )
      ).insertId;
    if (old && s.path) {
      const a = s.path(old);
      const b = s.path({ ...old, ...data });
      if (a !== b) await addRedirect(a, b);
    }
    if (old && key === 'places' && old.dest_key !== data.dest_key)
      for (const [t, c] of [
        ['tour_packages', 'destination_key'],
        ['routes', 'dest_key'],
        ['photos', 'destination'],
      ])
        await run(`UPDATE \`${t}\` SET \`${c}\`=? WHERE \`${c}\`=?`, [data.dest_key, old.dest_key]);
    await log(u, id ? 'edit' : 'add', `${s.one}: ${data[s.name] ?? old?.[s.name]}`);
  } catch (e) {
    return { error: msg(e) };
  }
  fresh();
  if (!id) redirect(`/admin/${key}/${newId}?saved=1`);
  return { ok: 'Saved. The website is up to date.' };
}

export async function deleteItem(key: string, id: number) {
  const s = section(key);
  if (!s || s.remove === false) return;
  const u = await requireUser(s.role === 'staff' ? 'admin' : s.role);
  const old = (await rows<Record<string, any>>(`SELECT * FROM \`${s.table}\` WHERE id=?`, [id]))[0];
  if (old) {
    await run(`DELETE FROM \`${s.table}\` WHERE id=?`, [id]);
    if (key === 'trips') await addRedirect(s.path!(old), '/trips');
    await log(u, 'delete', `${s.one}: ${old[s.name]}`);
    fresh();
  }
  redirect(`/admin/${key}`);
}

export async function setReview(id: number, status: string) {
  const u = await requireUser('admin');
  if (!['approved', 'rejected', 'pending'].includes(status)) return;
  await run('UPDATE reviews SET status=? WHERE id=?', [status, id]);
  await log(u, 'review', `#${id} ${status}`);
  fresh();
}

// Enquiries
export async function saveEnquiry(id: number, _: State, f: FormData): Promise<State> {
  const u = await requireUser();
  const status = val(f, 'status', 20);
  if (!STATUS[status]) return { error: 'Please choose a status.' };
  const name = val(f, 'customer_name', 100);
  const mobile = val(f, 'mobile', 20);
  const date = val(f, 'pickup_date', 10);
  const price = val(f, 'estimated_price', 12);
  if (!name || mobile.replace(/\D/g, '').length < 10) return { error: 'Name and a full mobile number are needed.' };
  if (date && !isDate(date)) return { error: 'Please check the date.' };
  await run(
    'UPDATE booking_enquiries SET status=?, customer_name=?, mobile=?, trip_destination=?, travelers=?, pickup_date=?, drop_date=IF(drop_date < ?, NULL, drop_date), estimated_price=?, notes=? WHERE id=?',
    [
      status,
      name,
      mobile,
      val(f, 'trip_destination', 500),
      Math.max(1, Math.min(999, Number(val(f, 'travelers')) || 1)),
      date || null,
      date || null,
      price && Number(price) >= 0 && Number(price) < 1e8 ? Number(price) : null,
      val(f, 'notes', 5000),
      id,
    ],
  );
  await log(u, 'enquiry', `#${id} ${status}`);
  return { ok: 'Saved.' };
}

export async function addLead(_: State, f: FormData): Promise<State> {
  const u = await requireUser();
  const name = val(f, 'customer_name', 100);
  const mobile = val(f, 'mobile', 20);
  if (!name || mobile.replace(/\D/g, '').length < 10) return { error: 'Name and a full mobile number are needed.' };
  const r = await run(
    "INSERT INTO booking_enquiries (customer_name, mobile, trip_destination, notes, source, status, is_read) VALUES (?,?,?,?,'direct_call','new',1)",
    [name, mobile, val(f, 'trip_destination', 500), val(f, 'notes', 2000)],
  );
  await log(u, 'enquiry', `#${r.insertId} added by phone`);
  redirect(`/admin/enquiries/${r.insertId}`);
}

export async function binEnquiry(id: number, restore: boolean) {
  const u = await requireUser();
  await run(`UPDATE booking_enquiries SET deleted_at=${restore ? 'NULL' : 'NOW()'} WHERE id=?`, [id]);
  await log(u, 'enquiry', `#${id} ${restore ? 'restored' : 'moved to bin'}`);
  redirect(restore ? `/admin/enquiries/${id}` : '/admin/enquiries');
}

export async function purgeEnquiry(id: number) {
  const u = await requireUser('admin');
  await run('DELETE FROM booking_enquiries WHERE id=? AND deleted_at IS NOT NULL', [id]);
  await log(u, 'enquiry', `#${id} deleted for good`);
  redirect('/admin/enquiries?show=bin');
}

// Photos
export async function addPhoto(f: FormData): Promise<{ error?: string; name?: string }> {
  const u = await requireUser('admin');
  const file = f.get('file');
  if (!(file instanceof File) || !file.size) return { error: 'Please choose a photo.' };
  try {
    const caption = val(f, 'caption', 200);
    const name = await savePhoto(file, caption || file.name.replace(/\.\w+$/, ''));
    await run('INSERT INTO photos (destination, caption, filename) VALUES (?,?,?)', [
      slugify(val(f, 'destination', 50)) || 'general',
      caption,
      name,
    ]);
    await log(u, 'photo', `added ${name}`);
    fresh();
    return { name };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function editPhoto(id: number, _: State, f: FormData): Promise<State> {
  await requireUser('admin');
  await run('UPDATE photos SET caption=?, destination=? WHERE id=?', [
    val(f, 'caption', 200),
    slugify(val(f, 'destination', 50)) || 'general',
    id,
  ]);
  fresh();
  return { ok: 'Saved.' };
}

export async function deletePhoto(id: number, _: State, _f: FormData): Promise<State> {
  const u = await requireUser('admin');
  const p = (await rows<{ filename: string }>('SELECT filename FROM photos WHERE id=?', [id]))[0];
  if (!p) return { ok: 'Already deleted.' };
  const used: { n: string }[] = [];
  for (const [t, c] of [
    ['tour_packages', 'package_name'],
    ['tour_types', 'name'],
    ['reviews', 'name'],
    ['vehicles', 'vehicle_name'],
  ])
    used.push(...(await rows<{ n: string }>(`SELECT \`${c}\` n FROM \`${t}\` WHERE photo=?`, [p.filename])));
  if (used.length) return { error: `Used by ${used.map(x => x.n).join(', ')}. Choose another photo there first.` };
  await run('DELETE FROM photos WHERE id=?', [id]);
  await unlink(path.join(uploadDir(), path.basename(p.filename))).catch(() => {});
  await log(u, 'photo', `deleted ${p.filename}`);
  fresh();
  return { ok: 'Deleted.' };
}

// Settings
const SETTINGS: Record<string, 'text' | 'phone' | 'url' | 'email' | 'id'> = {
  agency_phone: 'phone',
  agency_phone2: 'phone',
  agency_whatsapp: 'phone',
  agency_email: 'email',
  agency_location: 'text',
  stat_guests: 'text',
  stat_vehicles: 'text',
  stat_places: 'text',
  stat_experts: 'text',
  founders: 'text',
  social_facebook: 'url',
  social_instagram: 'url',
  social_youtube: 'url',
  google_profile: 'url',
  ga4_id: 'id',
  ads_id: 'id',
  ads_conversion: 'id',
  google_verification: 'id',
};

export async function saveSettings(_: State, f: FormData): Promise<State> {
  const u = await requireUser('admin');
  const out: [string, string][] = [];
  for (const [k, t] of Object.entries(SETTINGS)) {
    if (!f.has(k)) continue;
    let v = val(f, k, 300);
    if (v && t === 'url' && !/^https:\/\/\S+$/.test(v)) return { error: 'Links should start with https://' };
    if (v && t === 'email' && !/^[^\s@]+@[^\s@]+\.\w{2,}$/.test(v)) return { error: 'Please check the email.' };
    if (v && t === 'phone' && v.replace(/\D/g, '').length < 10) return { error: 'Please enter the full phone number.' };
    if (k === 'agency_whatsapp') {
      v = v.replace(/\D/g, '');
      if (v.length === 10) v = '91' + v;
    }
    if (k === 'google_verification') v = v.match(/content="([^"]+)"/)?.[1] ?? v;
    if (v && t === 'id' && !/^[\w/=-]+$/.test(v)) return { error: 'Please check the Google codes.' };
    out.push([k, v]);
  }
  for (const [k, v] of out)
    await run(
      'INSERT INTO settings (setting_key, setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)',
      [k, v],
    );
  await log(u, 'settings', out.map(x => x[0]).join(', '));
  fresh();
  return { ok: 'Saved. The website is up to date.' };
}

// Team
const strong = (p: string) => {
  if (p.length < 10) throw new Error('Use a password with at least 10 characters.');
  return bcrypt.hash(p, 12);
};

export async function addUser(_: State, f: FormData): Promise<State> {
  const u = await requireUser('superadmin');
  const name = val(f, 'username', 50).toLowerCase();
  const role = val(f, 'role', 12);
  try {
    if (!/^[a-z0-9._-]{3,}$/.test(name)) throw new Error('Usernames need 3 or more letters or numbers.');
    if (!['staff', 'admin', 'superadmin'].includes(role)) throw new Error('Please choose a role.');
    await run('INSERT INTO admin_users (username, full_name, password_hash, role) VALUES (?,?,?,?)', [
      name,
      val(f, 'full_name', 100) || name,
      await strong(String(f.get('password') ?? '')),
      role,
    ]);
    await log(u, 'team', `added ${name} as ${role}`);
    return { ok: `${name} can now log in.` };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function editUser(id: number, _: State, f: FormData): Promise<State> {
  const u = await requireUser('superadmin');
  const role = val(f, 'role', 12);
  const p = String(f.get('password') ?? '');
  try {
    if (!['staff', 'admin', 'superadmin'].includes(role)) throw new Error('Please choose a role.');
    if (id === u.id && role !== 'superadmin') throw new Error('You cannot lower your own role.');
    const h = p ? await strong(p) : null;
    await run('UPDATE admin_users SET role=? WHERE id=?', [role, id]);
    if (h) await run('UPDATE admin_users SET password_hash=? WHERE id=?', [h, id]);
    if (id !== u.id) await run('DELETE FROM admin_sessions WHERE user_id=?', [id]);
    await log(u, 'team', `changed #${id}`);
    return { ok: 'Saved.' };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function deleteUser(id: number) {
  const u = await requireUser('superadmin');
  if (id === u.id) return;
  await run('DELETE FROM admin_sessions WHERE user_id=?', [id]);
  await run('DELETE FROM admin_users WHERE id=?', [id]);
  await log(u, 'team', `removed #${id}`);
  redirect('/admin/team');
}

export async function changePassword(_: State, f: FormData): Promise<State> {
  const u = await requireUser();
  const r = (await rows<{ password_hash: string }>('SELECT password_hash FROM admin_users WHERE id=?', [u.id]))[0];
  if (!(await allow(`pw:${u.id}`, 6))) return { error: 'Too many tries. Please wait 15 minutes.' };
  if (!(await bcrypt.compare(String(f.get('current') ?? ''), r.password_hash)))
    return { error: 'Your current password is not right.' };
  try {
    const h = await strong(String(f.get('password') ?? ''));
    await run('UPDATE admin_users SET password_hash=? WHERE id=?', [h, u.id]);
    await run('DELETE FROM admin_sessions WHERE user_id=?', [u.id]);
    await startSession(u.id);
    await log(u, 'password');
    return { ok: 'Password changed.' };
  } catch (e) {
    return { error: msg(e) };
  }
}
