// Adds the five special packages and the certificates once and hides the starter tour types. Edit them later in the admin.
import { connect } from './db.mjs';

const db = await connect();
const q = async (s, v = []) => (await db.query(s, v))[0];

// name, highlights, second line, photo, travellers the form starts with
const LIST = [
  ['Strangers Group Tour', 'Only Shimla • Only Manali', 'Shimla • Kasol • Manali', 'camp', 1],
  ['Student Campus Tour', 'School • College • University', 'All Himachal Tours', 'stadium', 30],
  [
    'Family Package Tour',
    'Customized Tours • Snow Adventures • Cultural Exploration',
    'All Himachal Tours',
    'snowtown',
    4,
  ],
  ['Honeymoon & Couple Tour', 'Shimla Manali • Kasol Jibhi Tirthan Valley • Chitkul Kalpa', '', 'redpeaks', 2],
  ['Senior Citizen Tour', 'Shimla Manali • Kinnaur • Dharamshala Dalhousie • Amritsar', '', 'church', 4],
];

const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-');

await q('INSERT IGNORE INTO site_pages (path, name, seo_title, seo_description, sort_order) VALUES (?,?,?,?,?)', [
  '/special-packages',
  'Special Packages',
  'Special Himachal Tour Packages',
  'Himachal tours for students, families, couples, senior citizens and solo travellers who want to join a group, with cab, driver and stay.',
  3,
]);

if ((await q('SELECT 1 FROM tour_types WHERE slug=?', [slug(LIST[0][0])])).length)
  console.log('The special packages are already there. Nothing changed.');
else {
  await db.beginTransaction();
  try {
    await q('UPDATE tour_types SET active=0, sort_order=sort_order+100');
    for (const [i, [name, tagline, about, pic, people]] of LIST.entries())
      await q('INSERT INTO tour_types SET ?', [
        { slug: slug(name), name, tagline, about, photo: `site:${pic}.webp`, people, sort_order: i + 1, active: 1 },
      ]);
    await db.commit();
    console.log('Special packages ready.');
  } catch (err) {
    await db.rollback();
    throw err;
  }
}

// The certificates are shown once. After that they are managed in the admin under Photos.
if (!(await q("SELECT 1 FROM photos WHERE destination='certificates'")).length) {
  const CERTS = [
    ['cert-tourism', 'Himachal Tourism registration, No. 11-2608/2026-DTO-SML'],
    ['cert-udyam', 'Udyam (MSME) registration, No. UDYAM-HP-09-0041372'],
    ['cert-pan-card', 'Business PAN card of Himachal Safar'],
  ];
  for (const [i, [file, caption]] of CERTS.entries())
    await q('INSERT INTO photos (destination, caption, filename, sort_order) VALUES (?,?,?,?)', [
      'certificates',
      caption,
      `site:${file}.webp`,
      i + 1,
    ]);
  console.log('Certificates added.');
}

// The place circles on the home page, set up once. After that they are managed in the admin under Places.
if (!(await q("SELECT 1 FROM destinations WHERE dest_key='kufri'")).length) {
  const PLACES = [
    ['shimla', 'Shimla', 'church'],
    ['dharamshala', 'Dharamshala', 'stadium'],
    ['kasol', 'Kasol', 'valley'],
    ['manali', 'Manali', 'manali'],
    ['spiti', 'Spiti Valley', 'peaks'],
    ['jibhi', 'Jibhi', 'green'],
    ['dalhousie', 'Dalhousie', 'tea'],
    ['sissu', 'Sissu', 'road'],
    ['kufri', 'Kufri', 'snowtown'],
    ['solang-valley', 'Solang Valley', 'ridge'],
    ['mcleodganj', 'McLeodganj', 'redpeaks'],
    ['kheerganga', 'Kheerganga', 'camp'],
    ['rohtang-pass', 'Rohtang Pass', 'trek'],
  ];
  for (const [i, [key, name, pic]] of PLACES.entries())
    await q(
      'INSERT INTO destinations (dest_key, name, photo, sort_order, active) VALUES (?,?,?,?,1) ON DUPLICATE KEY UPDATE photo=COALESCE(photo, VALUES(photo)), sort_order=VALUES(sort_order)',
      [key, name, `site:${pic}.webp`, i + 1],
    );
  console.log('Place circles ready.');
}

await db.end();
