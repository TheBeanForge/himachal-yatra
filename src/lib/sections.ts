// One description per thing the admin can manage. The list, the form, the checks and the saving all follow from it.
import { TYPES } from './format';
import type { Role } from './auth';

export type Field = {
  key: string;
  label: string;
  type:
    | 'text'
    | 'long'
    | 'number'
    | 'money'
    | 'date'
    | 'select'
    | 'check'
    | 'months'
    | 'pairs'
    | 'photo'
    | 'slug'
    | 'readonly';
  help?: string;
  required?: boolean;
  max?: number;
  min?: number;
  rows?: number;
  options?: [string, string][];
  optionsFrom?: 'places';
  cols?: string[];
  group?: string;
  from?: string;
  only?: string[];
};

export type Section = {
  table: string;
  title: string;
  one: string;
  intro: string;
  role: Role;
  name: string;
  order: string;
  list: [string, string, ('money' | 'status' | 'yes' | 'stars' | 'photo')?][];
  fields: Field[];
  path?: (r: Record<string, any>) => string;
  view?: (r: Record<string, any>) => boolean;
  add?: boolean;
  remove?: boolean;
  seo?: boolean;
};

const on: Field = { key: 'active', label: 'Show on the website', type: 'check' };

const order: Field = {
  key: 'sort_order',
  label: 'Position in the list',
  type: 'number',
  min: -99,
  max: 120,
  help: 'Lower numbers come first.',
};

const status: Field = {
  key: 'status',
  label: 'Show on the website',
  type: 'select',
  options: [
    ['active', 'Yes, show it'],
    ['inactive', 'No, hide it'],
  ],
};

const seo: Field[] = [
  {
    key: 'seo_title',
    label: 'Google title',
    type: 'text',
    max: 120,
    group: 'Google result',
    help: 'Best under 60 letters. Start with the words people search for.',
  },
  {
    key: 'seo_description',
    label: 'Google description',
    type: 'long',
    rows: 3,
    max: 320,
    group: 'Google result',
    help: 'Best between 110 and 160 letters.',
  },
];

/** The fixed pages of the website. */
export const PAGES = [
  '/',
  '/trips',
  '/special-packages',
  '/cabs',
  '/certificates',
  '/contact',
  '/book',
  '/cancellation',
  '/terms',
  '/privacy',
];

const SECTIONS: Record<string, Section> = {
  trips: {
    table: 'tour_packages',
    title: 'Trips',
    one: 'trip',
    intro: 'The tour packages people can book.',
    role: 'admin',
    name: 'package_name',
    order: 'sort_order, id',
    seo: true,
    path: r => `/trips/${r.slug}`,
    view: r => r.status === 'active',
    list: [
      ['photo', '', 'photo'],
      ['package_name', 'Trip'],
      ['duration_days', 'Days'],
      ['old_price', 'Old price', 'money'],
      ['price_sedan', 'Sedan price now', 'money'],
      ['status', 'Status', 'status'],
    ],
    fields: [
      { key: 'package_name', label: 'Trip name', type: 'text', required: true, max: 150 },
      {
        key: 'slug',
        label: 'Web address',
        type: 'slug',
        from: 'package_name',
        max: 150,
        help: 'If you change it, the old address keeps working.',
      },
      { key: 'summary', label: 'One line about the trip', type: 'long', rows: 2, max: 400 },
      { key: 'description', label: 'Places, separated by commas', type: 'text', max: 300 },
      { key: 'photo', label: 'Main photo', type: 'photo' },
      {
        key: 'pickup',
        label: 'Pickup',
        type: 'text',
        max: 120,
        group: 'Price and length',
        help: 'Like Chandigarh, or Chandigarh to Amritsar.',
      },
      {
        key: 'duration_days',
        label: 'Days',
        type: 'number',
        min: 1,
        max: 30,
        required: true,
        group: 'Price and length',
      },
      {
        key: 'duration_nights',
        label: 'Nights',
        type: 'number',
        min: 0,
        max: 30,
        group: 'Price and length',
        help: '0 means one less than the days.',
      },
      {
        key: 'price_sedan',
        label: 'Price for one sedan now',
        type: 'money',
        min: 1,
        required: true,
        group: 'Price and length',
        help: 'For the whole trip in one sedan, up to 4 travellers, like 18000. Nothing is added on the website.',
      },
      {
        key: 'old_price',
        label: 'Old price, shown crossed out',
        type: 'money',
        group: 'Price and length',
        help: 'Like 20000. Use a price you really charged. Leave 0 to show no cut price.',
      },
      {
        key: 'trip_type',
        label: 'Kind of trip',
        type: 'select',
        options: Object.entries(TYPES),
        group: 'How it is shown',
        help: 'Used to suggest similar trips.',
      },
      { key: 'destination_key', label: 'Main place', type: 'select', optionsFrom: 'places', group: 'How it is shown' },
      {
        key: 'min_seats',
        label: 'Smallest cab allowed, in seats',
        type: 'number',
        min: 0,
        max: 50,
        group: 'How it is shown',
        help: 'Use 7 for Spiti and Ladakh so nobody is offered a sedan. 0 means any cab.',
      },
      {
        key: 'season_months',
        label: 'Months this trip runs',
        type: 'months',
        group: 'How it is shown',
        help: 'Leave empty for all year.',
      },
      { ...order, group: 'How it is shown' },
      { ...status, group: 'How it is shown' },
      {
        key: 'itinerary',
        label: 'Day by day',
        type: 'pairs',
        cols: ['Day title', 'What happens', 'Highest point in metres'],
        group: 'Trip page',
      },
      { key: 'included', label: 'Included, one per line', type: 'long', group: 'Trip page' },
      { key: 'not_included', label: 'Not included, one per line', type: 'long', group: 'Trip page' },
      { key: 'packing', label: 'What to pack, one per line', type: 'long', group: 'Trip page' },
      {
        key: 'faqs',
        label: 'Questions and answers',
        type: 'pairs',
        cols: ['Question', 'Answer'],
        group: 'Trip page',
        help: 'Google can read these too.',
      },
      ...seo,
    ],
  },
  special: {
    table: 'tour_types',
    title: 'Special packages',
    one: 'special package',
    intro: 'Packages for a kind of traveller, such as students or couples.',
    role: 'admin',
    name: 'name',
    order: 'active DESC, sort_order, id',
    path: r => `/special-packages/${r.slug}`,
    view: r => !!r.active,
    list: [
      ['photo', '', 'photo'],
      ['name', 'Package'],
      ['tagline', 'Highlights'],
      ['active', 'Shown', 'yes'],
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true, max: 100 },
      { key: 'slug', label: 'Short name for links', type: 'slug', from: 'name', max: 150 },
      { key: 'tagline', label: 'Highlights, separated by •', type: 'text', max: 200 },
      {
        key: 'about',
        label: 'Second line',
        type: 'text',
        max: 120,
        help: 'For example All Himachal Tours. Leave it empty to hide it.',
      },
      {
        key: 'people',
        label: 'Usual group size',
        type: 'number',
        min: 1,
        max: 50,
        required: true,
        help: 'The request form starts with this many travellers.',
      },
      { key: 'photo', label: 'Photo', type: 'photo' },
      order,
      on,
      {
        key: 'packs',
        label: 'Fixed price packages',
        type: 'pairs',
        cols: ['Name', 'What you get, with • between', 'Price for one person', 'Small label'],
        group: 'Own page',
        help: 'For example Budget, Standard and Premium. With a price here, guests choose one on the card, and each one gets its own page.',
      },
      {
        key: 'itinerary',
        label: 'Itinerary',
        type: 'pairs',
        cols: ['Place', 'Sights, with • between them'],
        group: 'Own page',
      },
      {
        key: 'stay',
        label: 'Stay and travel',
        type: 'pairs',
        cols: ['Title', 'Details'],
        group: 'Own page',
        help: 'Start a line in any of these lists with Premium Package: to show it only on that package.',
      },
      { key: 'included', label: 'Included, one per line', type: 'long', group: 'Own page' },
      { key: 'not_included', label: 'Not included, one per line', type: 'long', group: 'Own page' },
      { key: 'packing', label: 'Things to carry, one per line', type: 'long', group: 'Own page' },
      { key: 'info', label: 'Important information, one per line', type: 'long', group: 'Own page' },
    ],
  },
  places: {
    table: 'destinations',
    title: 'Places',
    one: 'place',
    intro:
      'The places people can search for. A place with a photo and a package is also shown as a circle on the home page.',
    role: 'admin',
    name: 'name',
    order: 'sort_order, id',
    list: [
      ['photo', '', 'photo'],
      ['name', 'Place'],
      ['active', 'Shown', 'yes'],
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true, max: 100 },
      { key: 'dest_key', label: 'Short name for links', type: 'slug', from: 'name', max: 50 },
      {
        key: 'photo',
        label: 'Photo',
        type: 'photo',
        help: 'Shown in a circle on the home page. Leave it empty to hide the circle.',
      },
      order,
      on,
    ],
  },
  cabs: {
    table: 'vehicles',
    title: 'Cabs',
    one: 'cab',
    intro: 'Cab names, seats and day rates. Quotes on the website use these straight away.',
    role: 'admin',
    name: 'vehicle_name',
    order: 'sort_order, daily_rate',
    list: [
      ['vehicle_name', 'Cab'],
      ['seating_capacity', 'Seats'],
      ['old_rate', 'Old rate', 'money'],
      ['daily_rate', 'Per day', 'money'],
      ['status', 'Status', 'status'],
    ],
    fields: [
      { key: 'vehicle_name', label: 'Cab name', type: 'text', required: true, max: 100 },
      {
        key: 'seating_capacity',
        label: 'Passenger seats, without the driver',
        type: 'text',
        required: true,
        max: 20,
        help: 'For example 7+1.',
      },
      { key: 'daily_rate', label: 'Rate per day now', type: 'money', min: 1, required: true },
      { key: 'old_rate', label: 'Old rate, shown crossed out', type: 'money', help: 'Leave 0 to show no cut price.' },
      { key: 'best_for', label: 'Best for', type: 'text', max: 160 },
      order,
      status,
    ],
  },
  seasons: {
    table: 'seasonal_pricing',
    title: 'Busy dates',
    one: 'busy period',
    intro: 'Prices go up by this percentage when a trip starts inside these dates.',
    role: 'admin',
    name: 'name',
    order: 'start_date DESC',
    list: [
      ['name', 'Name'],
      ['start_date', 'From'],
      ['end_date', 'To'],
      ['surcharge_pct', 'Extra %'],
      ['active', 'On', 'yes'],
    ],
    fields: [
      { key: 'name', label: 'Name guests will see', type: 'text', required: true, max: 100 },
      { key: 'start_date', label: 'From', type: 'date', required: true },
      { key: 'end_date', label: 'To', type: 'date', required: true },
      { key: 'surcharge_pct', label: 'Extra percent', type: 'number', min: 0, max: 100, required: true },
      { ...on, label: 'Use this in quotes' },
    ],
  },
  taxes: {
    table: 'taxes_fees',
    title: 'Taxes',
    one: 'tax',
    intro: 'Added to every quote. The same tax entered twice is charged once.',
    role: 'admin',
    name: 'name',
    order: 'sort_order, id',
    list: [
      ['name', 'Name'],
      ['value', 'Value'],
      ['type', 'Kind'],
      ['active', 'On', 'yes'],
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true, max: 100 },
      {
        key: 'type',
        label: 'Kind',
        type: 'select',
        options: [
          ['percentage', 'Percent'],
          ['flat', 'Fixed rupees'],
        ],
      },
      { key: 'value', label: 'Value', type: 'number', min: 0, max: 100000, required: true },
      {
        key: 'apply_on',
        label: 'Charged on',
        type: 'select',
        options: [
          ['total', 'Everything'],
          ['package_cost', 'Trip only'],
          ['vehicle_cost', 'Cab only'],
        ],
      },
      order,
      { ...on, label: 'Use this in quotes' },
    ],
  },
  cities: {
    table: 'pickup_locations',
    title: 'Pickup cities',
    one: 'city',
    intro: 'The cities people can choose on the booking form.',
    role: 'admin',
    name: 'city',
    order: 'sort_order, city',
    list: [
      ['city', 'City'],
      ['active', 'Shown', 'yes'],
    ],
    fields: [{ key: 'city', label: 'City', type: 'text', required: true, max: 100 }, order, on],
  },
  reviews: {
    table: 'reviews',
    title: 'Reviews',
    one: 'review',
    intro: 'Nothing goes on the website until you approve it. Only approve reviews from real guests.',
    role: 'admin',
    name: 'name',
    order: "status='pending' DESC, submitted_at DESC",
    list: [
      ['name', 'Guest'],
      ['rating', 'Rating', 'stars'],
      ['review_text', 'Review'],
      ['status', 'Status', 'status'],
    ],
    fields: [
      { key: 'name', label: 'Guest name', type: 'text', required: true, max: 100 },
      { key: 'city', label: 'City', type: 'text', max: 80 },
      { key: 'route', label: 'Trip', type: 'text', max: 120 },
      {
        key: 'rating',
        label: 'Rating',
        type: 'select',
        options: [
          ['5', '5'],
          ['4', '4'],
          ['3', '3'],
          ['2', '2'],
          ['1', '1'],
        ],
      },
      {
        key: 'review_text',
        label: 'Review',
        type: 'long',
        rows: 6,
        required: true,
        max: 1500,
        help: 'Keep the guest’s own words.',
      },
      { key: 'photo', label: 'Photo', type: 'photo' },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: [
          ['pending', 'Waiting'],
          ['approved', 'Approved, show it'],
          ['rejected', 'Do not show'],
        ],
      },
    ],
  },
  pages: {
    table: 'site_pages',
    title: 'Pages',
    one: 'page',
    intro: 'Google titles for the fixed pages, and the text of your policies.',
    role: 'admin',
    name: 'name',
    order: 'sort_order',
    seo: true,
    add: false,
    remove: false,
    path: r => r.path,
    view: () => true,
    list: [
      ['name', 'Page'],
      ['path', 'Address'],
      ['seo_title', 'Google title'],
    ],
    fields: [
      { key: 'name', label: 'Page name', type: 'text', required: true, max: 100 },
      {
        key: 'body',
        label: 'Page text',
        type: 'long',
        rows: 22,
        only: ['/cancellation', '/terms', '/privacy'],
        help: 'Start a line with ## for a heading and - for a list.',
      },
      ...seo,
    ],
  },
  redirects: {
    table: 'redirects',
    title: 'Redirects',
    one: 'redirect',
    intro: 'Sends visitors and Google from an old address to a new one.',
    role: 'admin',
    name: 'from_path',
    order: 'id DESC',
    list: [
      ['from_path', 'Old address'],
      ['to_path', 'Goes to'],
    ],
    fields: [
      { key: 'from_path', label: 'Old address', type: 'text', required: true, max: 190, help: 'For example /old-page' },
      {
        key: 'to_path',
        label: 'New address',
        type: 'text',
        required: true,
        max: 255,
        help: 'For example /trips/manali-tour',
      },
    ],
  },
};

export const section = (k: string): Section | null => (Object.hasOwn(SECTIONS, k) ? SECTIONS[k] : null);

export const STATUS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  quoted: 'Quoted',
  confirmed: 'Confirmed',
  closed: 'Done',
  cancelled: 'Cancelled',
};

export const SITE_PHOTOS = [
  'group-tour',
  'tour-campus',
  'tour-family',
  'tour-couple',
  'tour-senior',
  'ridge',
  'manali',
  'church',
  'camp',
  'tea',
  'redpeaks',
  'peaks',
  'valley',
  'road',
  'green',
  'hut',
  'snowtown',
  'stadium',
  'trek',
].map(n => `site:${n}.webp`);
