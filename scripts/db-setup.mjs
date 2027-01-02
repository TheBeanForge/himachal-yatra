// Prepares the database. Safe to run again: it adds what is missing and never deletes or replaces your data.
import fs from 'node:fs';
import { connect } from './db.mjs';
import * as C from './content.mjs';
import { tours } from './content-tours.mjs';

const here = new URL('.', import.meta.url);
const read = p => fs.readFileSync(new URL(p, here), 'utf8');
const db = await connect({ multipleStatements: true });
const q = async (s, p = []) => (await db.query(s, p))[0];

const slug = s =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const fresh = !(await q("SHOW TABLES LIKE 'tour_packages'")).length;
await q('SET FOREIGN_KEY_CHECKS=0;' + read('../db/schema.sql') + 'SET FOREIGN_KEY_CHECKS=1;');

if (fresh) {
  await q(read('../db/starter-data.sql'));
  await q("UPDATE vehicles SET status='active'");
  console.log('New database: starter trips, cabs and cities added.');
}

const cols = {
  tour_packages: {
    price_sedan: 'DECIMAL(10,2) NULL',
    pickup: 'VARCHAR(120) NULL',
    price_per_person: 'DECIMAL(10,2) NULL',
    old_price: 'DECIMAL(10,2) NULL',
    destination_key: 'VARCHAR(50) NULL',
    photo: 'VARCHAR(255) NULL',
    sort_order: 'INT NOT NULL DEFAULT 0',
    additional_charge_per_person: 'DECIMAL(10,2) DEFAULT 0',
    is_bestseller: 'TINYINT(1) NOT NULL DEFAULT 0',
    slug: 'VARCHAR(160) NULL UNIQUE',
    trip_type: "VARCHAR(20) NOT NULL DEFAULT 'classic'",
    summary: 'TEXT NULL',
    min_seats: 'INT NOT NULL DEFAULT 0',
    season_months: "VARCHAR(40) NOT NULL DEFAULT ''",
    itinerary: 'LONGTEXT NULL',
    included: 'TEXT NULL',
    not_included: 'TEXT NULL',
    packing: 'TEXT NULL',
    faqs: 'LONGTEXT NULL',
    seo_title: 'VARCHAR(120) NULL',
    seo_description: 'VARCHAR(320) NULL',
    updated_at: 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  },
  destinations: {
    altitude_m: 'INT NULL',
    tagline: 'VARCHAR(200) NULL',
    photo: 'VARCHAR(255) NULL',
    about: 'TEXT NULL',
    highlights: 'LONGTEXT NULL',
    seasons: 'LONGTEXT NULL',
    roads_in: 'LONGTEXT NULL',
    notes: 'LONGTEXT NULL',
    show_page: 'TINYINT(1) NOT NULL DEFAULT 0',
    seo_title: 'VARCHAR(120) NULL',
    seo_description: 'VARCHAR(320) NULL',
  },
  vehicles: {
    old_rate: 'DECIMAL(10,2) NULL',
    photo: 'VARCHAR(255) NULL',
    sort_order: 'INT NOT NULL DEFAULT 0',
    best_for: 'VARCHAR(160) NULL',
  },
  routes: {
    slug: 'VARCHAR(160) NULL UNIQUE',
    about: 'TEXT NULL',
    stops: 'TEXT NULL',
    active: 'TINYINT(1) NOT NULL DEFAULT 1',
    seo_title: 'VARCHAR(120) NULL',
    seo_description: 'VARCHAR(320) NULL',
    updated_at: 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  },
  booking_enquiries: {
    whatsapp: 'VARCHAR(20) NULL',
    pickup_time: 'VARCHAR(5) NULL',
    deleted_at: 'DATETIME NULL',
    is_read: 'TINYINT(1) NOT NULL DEFAULT 0',
  },
};

const addColumns = async cols => {
  for (const [t, cs] of Object.entries(cols)) {
    const have = new Set((await q(`SHOW COLUMNS FROM \`${t}\``)).map(c => c.Field));
    for (const [c, def] of Object.entries(cs))
      if (!have.has(c)) await q(`ALTER TABLE \`${t}\` ADD COLUMN \`${c}\` ${def}`);
  }
};
await addColumns(cols);

await q(`CREATE TABLE IF NOT EXISTS guides (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(160) NOT NULL UNIQUE, title VARCHAR(200) NOT NULL, summary VARCHAR(320) NULL, photo VARCHAR(255) NULL, body LONGTEXT NULL, status ENUM('draft','published') NOT NULL DEFAULT 'draft', seo_title VARCHAR(120) NULL, seo_description VARCHAR(320) NULL, published_at DATETIME NULL, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS roads (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, place VARCHAR(160) NULL, altitude_m INT NULL, open_months VARCHAR(40) NOT NULL DEFAULT '', note VARCHAR(255) NULL, today ENUM('unknown','open','closed') NOT NULL DEFAULT 'unknown', sort_order INT NOT NULL DEFAULT 0, active TINYINT(1) NOT NULL DEFAULT 1, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS site_pages (id INT AUTO_INCREMENT PRIMARY KEY, path VARCHAR(100) NOT NULL UNIQUE, name VARCHAR(100) NOT NULL, seo_title VARCHAR(120) NULL, seo_description VARCHAR(320) NULL, body LONGTEXT NULL, sort_order INT NOT NULL DEFAULT 0, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS tour_types (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(160) NOT NULL UNIQUE, name VARCHAR(100) NOT NULL, tagline VARCHAR(200) NULL, photo VARCHAR(255) NULL, people INT NOT NULL DEFAULT 4, trip_ids VARCHAR(500) NOT NULL DEFAULT '', about TEXT NULL, points LONGTEXT NULL, faqs LONGTEXT NULL, seo_title VARCHAR(120) NULL, seo_description VARCHAR(320) NULL, sort_order INT NOT NULL DEFAULT 0, active TINYINT(1) NOT NULL DEFAULT 1, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS redirects (id INT AUTO_INCREMENT PRIMARY KEY, from_path VARCHAR(190) NOT NULL UNIQUE, to_path VARCHAR(255) NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS admin_sessions (token_hash CHAR(64) PRIMARY KEY, user_id INT NOT NULL, expires_at DATETIME NOT NULL, KEY (expires_at)) DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS rate_events (id BIGINT AUTO_INCREMENT PRIMARY KEY, bucket VARCHAR(120) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, KEY (bucket, created_at)) DEFAULT CHARSET=utf8mb4;`);

const J = JSON.stringify;
// Trips
const used = new Set((await q('SELECT slug FROM tour_packages WHERE slug IS NOT NULL')).map(r => r.slug));

for (const p of await q('SELECT id, package_name, slug, photo, itinerary FROM tour_packages ORDER BY id')) {
  if (p.slug) continue;
  let s = slug(p.package_name) || `trip-${p.id}`;
  if (used.has(s)) s += `-${p.id}`;
  used.add(s);
  const t = C.trips[p.package_name];
  await q(
    'UPDATE tour_packages SET slug=?, included=COALESCE(included,?), not_included=COALESCE(not_included,?), packing=COALESCE(packing,?), faqs=COALESCE(faqs,?) WHERE id=?',
    [
      s,
      C.included,
      C.notIncluded,
      C.packing,
      J(t?.type === 'highroad' ? [...C.highFaqs, ...C.tripFaqs] : C.tripFaqs),
      p.id,
    ],
  );
  if (t)
    await q(
      "UPDATE tour_packages SET trip_type=?, min_seats=?, destination_key=COALESCE(NULLIF(destination_key,''),?), photo=COALESCE(NULLIF(photo,''),?), summary=COALESCE(summary,?), itinerary=COALESCE(itinerary,?), season_months=?, seo_title=COALESCE(seo_title,?), seo_description=COALESCE(seo_description,?) WHERE id=?",
      [t.type, t.minSeats, t.dest, 'site:' + t.image, t.summary, J(t.days), t.months, t.seoTitle, t.seoDesc, p.id],
    );
}

// Price per person for the whole trip. The 4,999-style prices replace only untouched starter prices.
for (const p of await q(
  'SELECT id, package_name, base_price_per_day * duration_days + COALESCE(additional_charge_per_person,0) total FROM tour_packages WHERE price_per_person IS NULL',
)) {
  const s = C.prices[p.package_name];
  const hit = s && Number(p.total) === s[0];
  await q('UPDATE tour_packages SET price_per_person=?, old_price=? WHERE id=?', [
    hit ? s[1] : p.total,
    hit ? s[2] : 0,
    p.id,
  ]);
}

await addColumns({
  tour_types: {
    packs: 'LONGTEXT NULL',
    itinerary: 'LONGTEXT NULL',
    stay: 'LONGTEXT NULL',
    included: 'TEXT NULL',
    not_included: 'TEXT NULL',
    packing: 'TEXT NULL',
    info: 'TEXT NULL',
  },
});

// Tour types, such as school and honeymoon tours
if (!(await q('SELECT 1 FROM tour_types LIMIT 1')).length) {
  const ids = Object.fromEntries(
    (await q('SELECT id, package_name FROM tour_packages ORDER BY id DESC')).map(r => [r.package_name, r.id]),
  );
  for (const [i, t] of tours.entries())
    await q(
      'INSERT INTO tour_types (slug,name,tagline,photo,people,trip_ids,about,points,faqs,seo_title,seo_description,sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      [
        t.slug,
        t.name,
        t.tagline,
        t.photo,
        t.people,
        t.trips
          .map(n => ids[n])
          .filter(Boolean)
          .join(','),
        t.about,
        J(t.points),
        J(t.faqs),
        t.seoTitle,
        t.seoDescription,
        i + 1,
      ],
    );
}

// Destinations
const D = JSON.parse(read('./content-destinations.json'));

for (const [k, d] of Object.entries(D))
  await q(
    'UPDATE destinations SET altitude_m=?, tagline=?, photo=?, about=?, highlights=?, seasons=?, roads_in=?, notes=?, show_page=1, seo_title=?, seo_description=? WHERE dest_key=? AND about IS NULL',
    [
      d.altitude_m,
      d.tagline,
      'site:' + d.image,
      d.about,
      J(d.highlights),
      J(d.seasons),
      J(d.roads),
      J(d.notes),
      d.seo_title,
      d.seo_description,
      k,
    ],
  );

// Cab routes
for (const r of await q('SELECT id, name, km, duration FROM routes WHERE slug IS NULL')) {
  const [a, b] = r.name.split(/ to /i);
  await q('UPDATE routes SET slug=?, seo_title=?, seo_description=? WHERE id=?', [
    slug(r.name),
    b ? `${a} to ${b} Taxi: Private Cab with Driver` : r.name,
    b
      ? `Book a private cab from ${a} to ${b}. About ${r.km} and ${r.duration.replace('hrs', 'hours')} by road. See day rates for sedans, SUVs and Tempo Travellers.`
      : null,
    r.id,
  ]);
}

const best = [
  [4, 'Couples and small families'],
  [6, 'Families with luggage'],
  [7, 'Long mountain drives'],
  [10, 'Bigger families and friends'],
  [12, 'Groups who want to sit together'],
  [99, 'Offices, schools and weddings'],
];

for (const v of await q('SELECT id, seating_capacity FROM vehicles WHERE best_for IS NULL'))
  await q('UPDATE vehicles SET best_for=? WHERE id=?', [
    best.find(b => (parseInt(v.seating_capacity) || 4) <= b[0])[1],
    v.id,
  ]);

if (!(await q('SELECT 1 FROM roads LIMIT 1')).length)
  for (const [i, r] of C.roads.entries())
    await q('INSERT INTO roads (name,place,altitude_m,open_months,note,sort_order) VALUES (?,?,?,?,?,?)', [
      ...r,
      i + 1,
    ]);

if (!(await q('SELECT 1 FROM guides LIMIT 1')).length)
  for (const g of C.guides)
    await q(
      "INSERT INTO guides (slug,title,summary,photo,body,status,seo_title,seo_description,published_at) VALUES (?,?,?,?,?,'published',?,?,NOW())",
      [g.slug, g.title, g.summary, 'site:' + g.image, g.body, g.seo_title, g.seo_description],
    );

for (const [i, p] of C.pages.entries())
  await q('INSERT IGNORE INTO site_pages (path,name,seo_title,seo_description,body,sort_order) VALUES (?,?,?,?,?,?)', [
    ...p,
    i,
  ]);

const set = {
  road_note: '',
  road_note_date: '',
  ga4_id: 'G-4GZDXE68YZ',
  ads_id: 'AW-18335368848',
  ads_conversion: 'AW-18335368848/zMbhCIf-ldMcEJCN_qZE',
  google_verification: '',
  founders: 'Vishal Thakur & Abhishek Thakur',
  founder_message: '',
  home_faqs: J(C.homeFaqs),
  google_profile: '',
};

for (const [k, v] of Object.entries(set))
  if (!(await q('SELECT 1 FROM settings WHERE setting_key=?', [k])).length)
    await q('INSERT INTO settings (setting_key,setting_value) VALUES (?,?)', [k, v]);

console.log(
  'Database ready.',
  (
    await q(
      'SELECT (SELECT COUNT(*) FROM tour_packages) trips, (SELECT COUNT(*) FROM destinations WHERE show_page=1) places, (SELECT COUNT(*) FROM routes) cab_routes, (SELECT COUNT(*) FROM guides) guides, (SELECT COUNT(*) FROM admin_users) staff',
    )
  )[0],
);

await db.end();
