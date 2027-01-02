// Adds the five special packages and the certificates once and hides the starter tour types. Edit them later in the admin.
import { connect } from './db.mjs';

const db = await connect();
const q = async (s, v = []) => (await db.query(s, v))[0];

// name, highlights, second line, photo, travellers the form starts with
const LIST = [
  ['Strangers Group Tour', 'Only Shimla • Only Manali', 'Shimla • Kasol • Manali', 'camp', 1],
  ['Student Campus Tour', 'School • College • University', 'All Himachal Tours', 'tour-school', 30],
  [
    'Family Package Tour',
    'Customized Tours • Snow Adventures • Cultural Exploration',
    'All Himachal Tours',
    'tour-family',
    4,
  ],
  ['Honeymoon & Couple Tour', 'Shimla Manali • Kasol Jibhi Tirthan Valley • Chitkul Kalpa', '', 'tour-couple', 2],
  ['Senior Citizen Tour', 'Shimla Manali • Kinnaur • Dharamshala Dalhousie • Amritsar', '', 'tour-senior', 4],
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

// The fixed prices and pages of the group and student tours, set up once.
const GROUP = {
  tagline: 'Only Shimla • Only Manali',
  about: 'Shimla • Kasol • Manali • Spiti',
  photo: 'site:group-tour.webp',
  packs: JSON.stringify([
    ['Budget Package', 'Comfortable Travel', '4999', ''],
    ['Standard Package', 'Quality Stay & Travel', '4999', ''],
    ['Premium Package', 'Premium Hotels & Experience', '7444', 'Recommended'],
  ]),
  itinerary: JSON.stringify([
    ['Only Shimla', 'The Ridge • Mall Road • Kufri'],
    [
      'Only Manali',
      'Hadimba Temple • Old Manali • Solang Valley • Sissu through the Atal Tunnel, when the road is open',
    ],
    ['Shimla, Kasol and Manali', 'The Ridge • Kufri • Kasol • Manikaran • Solang Valley'],
    ['Spiti', 'Key Monastery • Kaza • High villages, when the road is open'],
  ]),
  stay: JSON.stringify([
    ['Budget Package: Stay', 'A simple stay. We share the details on WhatsApp before you confirm.'],
    ['Standard Package: Stay', 'A quality stay. We share the hotel name on WhatsApp before you confirm.'],
    ['Premium Package: Stay', 'A premium hotel. We share the hotel name on WhatsApp before you confirm.'],
    ['Travel', 'The vehicle depends on the size of the group, from a private cab to a bus.'],
    ['Your group', 'You travel with new people. Come alone or bring your friends.'],
  ]),
  included:
    'Budget Package: Comfortable travel\nStandard Package: Quality stay and travel\nPremium Package: Premium hotels and experience\nTravel with the group and a driver\nDriver, fuel and trip planning',
  not_included: 'Meals\nEntry tickets and activities\nPersonal expenses',
  packing:
    'Warm jacket and one thermal layer\nShoes with grip, plus spare socks\nSunglasses and sunscreen\nTablets for travel sickness on hill bends\nPower bank and water bottle\nPhoto ID for every adult',
  info: 'The price is for one person\nWe confirm your dates, route and pickup point on WhatsApp\nSnow, rain or a closed road can change the route\nTell us about any health problem before the trip\nNo payment is taken on this website',
};
// The student tour: the prices and points of its poster. The rest is shared with the group tour.
const STUDENT = {
  photo: 'site:tour-school.webp',
  packs: JSON.stringify([
    ['Budget Package', 'Comfortable Bus • Basic Stay • Sightseeing', '4999', ''],
    ['Standard Package', 'AC Bus • Better Stay • Sightseeing + Local Support', '5999', ''],
    ['Premium Package', 'Luxury Bus • Premium Stay • Guided Tour + Extra Activities', '7499', 'Recommended'],
  ]),
  itinerary: JSON.stringify([
    ['Shimla', 'The Ridge • Mall Road • Kufri'],
    ['Manali', 'Hadimba Temple • Old Manali • Solang Valley'],
    ['Dharamshala', 'McLeodganj • Cricket stadium • Tea gardens'],
  ]),
  stay: JSON.stringify([
    ['Budget Package: Stay', 'A basic stay. We share the details on WhatsApp before you confirm.'],
    ['Standard Package: Stay', 'A better stay. We share the hotel name on WhatsApp before you confirm.'],
    ['Premium Package: Stay', 'A premium stay. We share the hotel name on WhatsApp before you confirm.'],
    ['Budget Package: Travel', 'A comfortable bus for the whole group.'],
    ['Standard Package: Travel', 'An AC bus for the whole group.'],
    ['Premium Package: Travel', 'A luxury bus for the whole group.'],
    ['Your group', 'Tell us the number of students and teachers, and we plan the seats.'],
  ]),
  included:
    'Budget Package: Travel by comfortable bus\nBudget Package: Basic stay\nBudget Package: Sightseeing\nStandard Package: Travel by AC bus\nStandard Package: Better stay\nStandard Package: Sightseeing and local support\nPremium Package: Travel by luxury bus\nPremium Package: Premium stay\nPremium Package: Guided tour and extra activities\nDriver, fuel and trip planning',
  not_included: GROUP.not_included,
  packing: GROUP.packing,
  info: GROUP.info,
};
for (const [key, data] of Object.entries({ [slug(LIST[0][0])]: GROUP, [slug(LIST[1][0])]: STUDENT })) {
  const done = await q(
    `UPDATE tour_types SET ${Object.keys(data)
      .map(k => `${k}=?`)
      .join(', ')} WHERE slug=? AND packs IS NULL`,
    [...Object.values(data), key],
  );
  if (done.affectedRows) console.log(`Prices and page ready: ${key}`);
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
