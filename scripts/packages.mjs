// Adds the 13 Himachal Safar packages and hides the starter ones. Safe to run again: a package already in the admin is left alone.
import { connect } from './db.mjs';
import * as C from './content.mjs';

const db = await connect();
const q = async (s, v = []) => (await db.query(s, v))[0];

// name, highlights, place, photo, [days, price for one sedan, pickup], starter package whose day plan fits
const LIST = [
  [
    'Shimla Manali',
    'Mall Road • Kufri • Solang Valley',
    'manali',
    'ridge',
    [6, 18000, 'Chandigarh'],
    'shimla-manali-tour',
  ],
  ['Spiti Circuit', 'Chitkul • Chandratal Lake • Key Monastery', 'spiti', 'peaks', [10, 37000, 'Chandigarh']],
  ['Manali Kasol Jibhi', 'Solang Valley • Manikaran • Tirthan Valley', 'manali', 'manali', [6, 23000, 'Chandigarh']],
  [
    'Jibhi Tirthan Valley',
    'Mini Thailand • Jalori Pass • Raghupur Fort Trek • Shangarh',
    'kullu',
    'green',
    [5, 20000, 'Chandigarh'],
  ],
  [
    'Dharamshala Dalhousie',
    'McLeodganj • Mini Switzerland Khajjiar • Bir Billing',
    'dharamshala',
    'stadium',
    [6, 23000, 'Amritsar to Amritsar'],
  ],
  ['Manali Sissu', 'Naggar Village • Atal Tunnel • Sissu Frozen Waterfall', 'manali', 'road', [4, 15000, 'Chandigarh']],
  [
    'Shimla Kufri Chail',
    'Jakhu Temple • Rashtrapati Niwas • Chail Palace',
    'shimla',
    'church',
    [5, 16000, 'Chandigarh'],
  ],
  [
    'Shimla Kalpa Chitkul',
    'Narkanda • Sarahan • Sangla Valley • Kailash View',
    'shimla',
    'snowtown',
    [6, 22000, 'Chandigarh'],
  ],
  [
    'Shimla Manali Amritsar',
    'Viceregal Lodge • Dharamshala • Dalhousie • Golden Temple',
    'shimla',
    'tea',
    [10, 26000, 'Chandigarh to Amritsar'],
  ],
  [
    'Hidden Himalayas',
    'Kasol • Manikaran • Kheerganga Trek',
    'kasol',
    'trek',
    [4, 16000, 'Chandigarh'],
    'kasol-kheerganga-tour',
  ],
  [
    'Mountain Pass Explorer',
    'Jispa • Rohtang Pass • Shinkula Pass • Baralacha La',
    'manali',
    'valley',
    [5, 30000, 'Manali'],
  ],
  [
    'Himachal Temple Circuit',
    'Naina Devi • Chintpurni • Baglamukhi • Jwalamukhi',
    'dharamshala',
    'hut',
    [4, 23000, 'Chandigarh'],
  ],
  [
    'Delhi Agra Amritsar',
    'India Gate • Red Fort • Taj Mahal • Golden Temple • Wagah Border',
    null,
    'camp',
    [7, 32000, 'Delhi to Delhi'],
  ],
];

// Where the links and tour types of a hidden starter package now lead.
const MOVED = {
  'kinnaur-spiti-tour': 'spiti-circuit-tour',
  'spiti-valley-tour': 'spiti-circuit-tour',
  'dharamshala-mcleod-ganj-tour': 'dharamshala-dalhousie-tour',
  'dalhousie-khajjiar-tour': 'dharamshala-dalhousie-tour',
  'shimla-tour': 'shimla-kufri-chail-tour',
  'manali-tour': 'manali-sissu-tour',
  'amritsar-dharamshala-tour': 'shimla-manali-amritsar-tour',
  'leh-ladakh-tour': 'mountain-pass-explorer-tour',
  'kullu-manali-tour': 'manali-kasol-jibhi-tour',
  'chail-kufri-tour': 'shimla-kufri-chail-tour',
  'kasol-kheerganga-tour': 'hidden-himalayas-tour',
};

// The crossed-out price: 2,000 more below 20,000, then 3,000 more, and 4,000 more from 30,000.
const before = p => p + (p < 20000 ? 2000 : p < 30000 ? 3000 : 4000);
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-tour';
const find = async s => (await q('SELECT * FROM tour_packages WHERE slug=?', [s]))[0];

if (await find('spiti-circuit-tour')) {
  console.log('The packages are already there. Nothing changed.');
  await db.end();
  process.exit(0);
}

await db.beginTransaction();

try {
  for (const [i, [name, places, dest, pic, [days, price, pickup], plan]] of LIST.entries()) {
    const old = plan && (await find(plan));
    if (old && slug(name) === plan) {
      await q(
        'UPDATE tour_packages SET description=?, sort_order=?, duration_days=?, duration_nights=?, price_sedan=?, pickup=?, old_price=? WHERE id=?',
        [places, i + 1, days, days - 1, price, pickup, before(price), old.id],
      );
      continue;
    }
    const row = {
      package_name: name,
      slug: slug(name),
      description: places,
      destination_key: dest,
      photo: `site:${pic}.webp`,
      sort_order: i + 1,
      status: 'active',
      duration_days: days,
      duration_nights: days - 1,
      old_price: before(price),
      price_sedan: price,
      pickup,
      itinerary: old?.itinerary ?? null,
      trip_type: old?.trip_type ?? 'classic',
      summary: old?.summary ?? null,
      included: C.included,
      not_included: C.notIncluded,
      packing: C.packing,
      faqs: JSON.stringify(C.tripFaqs),
    };
    await q('INSERT INTO tour_packages SET ?', [row]);
  }
  const ids = {};
  for (const [from, to] of Object.entries(MOVED)) {
    const a = await find(from);
    const b = await find(to);
    if (!a) continue;
    ids[a.id] = b.id;
    await q("UPDATE tour_packages SET status='inactive', sort_order=sort_order+100 WHERE id=?", [a.id]);
    await q('INSERT IGNORE INTO redirects (from_path, to_path) VALUES (?, ?)', [`/trips/${from}`, `/trips/${to}`]);
  }
  for (const t of await q('SELECT id, trip_ids FROM tour_types'))
    await q('UPDATE tour_types SET trip_ids=? WHERE id=?', [
      [
        ...new Set(
          t.trip_ids
            .split(',')
            .filter(Boolean)
            .map(x => ids[x] ?? x),
        ),
      ].join(','),
      t.id,
    ]);
  // The temple circuit belongs first under religious tours.
  await q("UPDATE tour_types SET trip_ids=CONCAT_WS(',', ?, NULLIF(trip_ids,'')) WHERE slug='religious-tours'", [
    (await find('himachal-temple-circuit-tour')).id,
  ]);
  await db.commit();
} catch (err) {
  await db.rollback();
  throw err;
}

console.log('Packages ready.', (await q("SELECT COUNT(*) shown FROM tour_packages WHERE status='active'"))[0]);
await db.end();
