// First-time page content. It only fills empty fields, so edits made in the admin are never replaced.
const T = (type, image, minSeats, dest, seoTitle, seoDesc, summary, days, months = '') => ({
  type,
  image,
  minSeats,
  dest,
  seoTitle,
  seoDesc,
  summary,
  days,
  months,
});

export const trips = {
  'Shimla Manali Tour': T(
    'classic',
    'ridge.webp',
    0,
    'manali',
    'Shimla Manali Tour Package, 6 Days',
    'Shimla Manali tour package for 6 days with stay, private cab and driver. See the day plan, what is included and the full price for your group.',
    'Both of Himachal’s favourite hill towns in one trip, with the same cab and driver all the way.',
    [
      ['Arrive in Shimla', 'Check in and rest. Walk the Ridge and Mall Road in the evening.', '2205'],
      ['Kufri', 'A short drive up for wide snow views, then back to Shimla by night.', '2720'],
      [
        'Drive to Manali',
        'A full day through the Kullu valley beside the Beas river, with stops when you want them.',
        '2050',
      ],
      ['Solang Valley', 'Snow play in winter. Paragliding and ropeway rides when the weather is clear.', '2560'],
      [
        'Rohtang Pass or Sissu',
        'Rohtang is usually open from June to November. In winter we go through the Atal Tunnel to Sissu if the road is open.',
        '3978',
      ],
      ['Old Manali and home', 'Hadimba Temple, a slow breakfast in Old Manali, then the drive back.', '2050'],
    ],
  ),
  'Kinnaur Spiti Tour': T(
    'highroad',
    'peaks.webp',
    7,
    'spiti',
    'Kinnaur Spiti Tour Package, 9 Days',
    'Kinnaur and Spiti tour package for 9 days in a private SUV. Sangla, Chitkul, Tabo and Kaza with a slow, safe climb. See the plan and price.',
    'The gentle way into Spiti: up through the apple villages of Kinnaur, gaining height a little each day.',
    [
      ['Shimla to Sarahan', 'Follow the Sutlej river and visit the Bhimakali Temple.', '2313'],
      ['Sarahan to Sangla', 'Into the Baspa valley, one of the prettiest in Kinnaur.', '2680'],
      ['Chitkul', 'The last village on this road, with a riverside walk.', '3450'],
      ['Nako', 'A lake village high above the valley.', '3662'],
      ['Tabo', 'A monastery more than a thousand years old. An easy day to get used to the height.', '3280'],
      ['Kaza', 'Stop at Dhankar on the way, then settle in the main town of Spiti.', '3800'],
      ['Key and Kibber', 'Key Monastery on its hill, and the high village of Kibber.', '4270'],
      ['Pin Valley', 'Empty roads and wide mountain views, with a night back in the valley.', '3800'],
      [
        'Drive out',
        'We choose the way home by road condition: over Kunzum when it is open, or back through Kinnaur.',
        '4590',
      ],
    ],
  ),
  'Spiti Valley Tour': T(
    'highroad',
    'redpeaks.webp',
    7,
    'spiti',
    'Spiti Valley Tour Package, 7 Days',
    'Spiti Valley tour package for 7 days by private SUV. Kaza, Key Monastery and Chandratal, usually open June to September. See the plan and price.',
    'High desert, old monasteries and a crescent lake, in an SUV with a driver who knows the road.',
    [
      ['Arrive in Manali', 'Rest and let your body get used to the height.', '2050'],
      ['Manali to Kaza', 'A long, rough and beautiful day over Kunzum Pass.', '4590'],
      ['Kaza and Key', 'An easy day. Key Monastery and the Kaza market.', '4166'],
      ['Kibber and Langza', 'High villages, fossils and big skies.', '4400'],
      ['Dhankar and Pin Valley', 'The cliff monastery and the turn into Pin Valley.', '3894'],
      ['Chandratal', 'The moon-shaped lake, with a night in camp when it is open.', '4300'],
      ['Back to Manali', 'Through Lahaul and down to town.', '4300'],
    ],
    '6,7,8,9',
  ),
  'Dharamshala McLeod Ganj Tour': T(
    'adventure',
    'camp.webp',
    0,
    'dharamshala',
    'Dharamshala McLeod Ganj Tour Package, 4 Days',
    'Dharamshala and McLeod Ganj tour package for 4 days with private cab. Triund, monasteries and Bir Billing. See the day plan and full price.',
    'Monasteries and cafés below, the Triund ridge above, and the Dhauladhar range behind it all.',
    [
      ['Arrive in McLeod Ganj', 'The Dalai Lama Temple and an evening in the market.', '2082'],
      [
        'Triund',
        'A half-day walk up to the ridge. We help you choose a gentler day if you would rather not climb.',
        '2850',
      ],
      ['Kangra and Palampur', 'Kangra Fort, then tea gardens below the mountains.', '1220'],
      ['Bir Billing and home', 'Watch the paragliders, or fly if the weather allows, then drive back.', '2400'],
    ],
  ),
  'Dalhousie Khajjiar Tour': T(
    'classic',
    'tea.webp',
    0,
    'dalhousie',
    'Dalhousie Khajjiar Tour Package, 4 Days',
    'Dalhousie and Khajjiar tour package for 4 days with private cab and driver. Meadow, old churches and Chamba town. See the plan and price.',
    'Quiet hill houses, cedar roads and the big green bowl of Khajjiar.',
    [
      ['Arrive in Dalhousie', 'Gandhi Chowk and St. John’s Church in the evening.', '2036'],
      ['Khajjiar', 'A slow day on the meadow, ringed by cedar forest.', '1920'],
      ['Dainkund and Chamba', 'A short ridge walk, then the old temples of Chamba town.', '2755'],
      ['Drive home', 'Breakfast with a view and an easy start.', '2036'],
    ],
  ),
  'Shimla Tour': T(
    'weekend',
    'church.webp',
    0,
    'shimla',
    'Shimla Tour Package, 3 Days',
    'Shimla tour package for 3 days with private cab and driver. Mall Road, Kufri and Chail in one weekend. See the day plan and full price.',
    'A proper hill weekend, close enough to leave after breakfast.',
    [
      ['Arrive in Shimla', 'Christ Church, the Ridge and Mall Road on foot.', '2205'],
      ['Kufri and Chail', 'Snow views in the morning and the quiet palace town after lunch.', '2720'],
      ['Naldehra and home', 'A last cedar walk before the drive back.', '2044'],
    ],
  ),
  'Manali Tour': T(
    'classic',
    'manali.webp',
    0,
    'manali',
    'Manali Tour Package, 4 Days',
    'Manali tour package for 4 days with stay, private cab and driver. Solang Valley, Rohtang and Old Manali. See the day plan and full price.',
    'Four days by the Beas, with a snow day, a town day and time to do nothing.',
    [
      ['Arrive in Manali', 'Check in and walk the Mall in the evening.', '2050'],
      ['Solang Valley', 'Snow, paragliding or ropeways, depending on the season.', '2560'],
      [
        'Rohtang Pass or Sissu',
        'Rohtang from about June to November. Sissu through the Atal Tunnel when the pass is shut.',
        '3978',
      ],
      ['Old Manali and home', 'Hadimba Temple, cafés and the road back through Kullu.', '2050'],
    ],
  ),
  'Amritsar Dharamshala Tour': T(
    'classic',
    'stadium.webp',
    0,
    'dharamshala',
    'Amritsar Dharamshala Tour Package, 5 Days',
    'Amritsar and Dharamshala tour package for 5 days with private cab. Golden Temple, Wagah Border and McLeod Ganj. See the plan and price.',
    'The Golden Temple at night, then up into the hills by the next evening.',
    [
      ['Amritsar', 'The Golden Temple in the evening, when the water lights up.', '234'],
      ['Wagah Border', 'Old city food in the morning and the border ceremony at sunset.', '234'],
      ['Drive to Dharamshala', 'Leave the plains behind. An easy evening in McLeod Ganj.', '2082'],
      ['Dharamshala', 'The Dalai Lama Temple, Bhagsu waterfall and the cricket stadium.', '2082'],
      ['Drive home', 'A mountain breakfast before the road back.', '1457'],
    ],
  ),
  'Leh Ladakh Tour': T(
    'highroad',
    'valley.webp',
    7,
    'leh',
    'Leh Ladakh Road Trip Package from Manali, 8 Days',
    'Leh Ladakh road trip from Manali for 8 days in a private SUV. Sarchu, Pangong Lake and Nubra Valley. See the day plan, months and price.',
    'The great Manali to Leh road, with a night in between so the height does not catch you out.',
    [
      ['Manali to Jispa', 'Through the Atal Tunnel into Lahaul. A short first day, on purpose.', '3200'],
      ['Jispa to Sarchu', 'Over Baralacha La to a camp on the plain.', '4890'],
      ['Sarchu to Leh', 'High passes and the More plains, then down to Leh.', '5328'],
      ['Rest in Leh', 'No driving. Walk, eat and let your body settle.', '3500'],
      ['Nubra Valley', 'Over Khardung La to the sand dunes.', '5359'],
      ['Pangong Lake', 'The long blue lake, with a night near the water.', '4350'],
      ['Back to Leh', 'Monasteries on the way and the market in the evening.', '3500'],
      ['Journey ends', 'Fly out from Leh, or ask us to plan the drive back.', '3500'],
    ],
    '6,7,8,9',
  ),
  'Kasol Kheerganga Tour': T(
    'adventure',
    'road.webp',
    0,
    'kasol',
    'Kasol Kheerganga Tour Package, 4 Days',
    'Kasol and Kheerganga tour package for 4 days with private cab. Parvati valley walks, hot springs and Tosh. See the plan and full price.',
    'River cafés, a forest climb and a hot spring at the top.',
    [
      ['Arrive in Kasol', 'A riverside evening in the Parvati valley.', '1580'],
      ['Manikaran and Tosh', 'Hot springs and the gurudwara, then the hill village of Tosh.', '2400'],
      ['Kheerganga', 'A full-day forest walk to the hot spring. You need fair fitness and good shoes.', '2960'],
      ['Chalal and home', 'A last flat walk by the river before the drive.', '1640'],
    ],
  ),
  'Kullu Manali Tour': T(
    'classic',
    'green.webp',
    0,
    'kullu',
    'Kullu Manali Tour Package, 5 Days',
    'Kullu Manali tour package for 5 days with stay, private cab and driver. Kasol, Manikaran and Solang Valley. See the plan and full price.',
    'The whole valley at an easy pace, from the Parvati river up to the snow.',
    [
      ['Arrive in Kullu', 'Shawl weavers and the riverside.', '1279'],
      ['Kasol and Manikaran', 'A day in the Parvati valley, with hot springs.', '1760'],
      ['Naggar to Manali', 'The old castle road on the quiet side of the river.', '2050'],
      ['Solang Valley', 'Snow or paragliding, by season.', '2560'],
      ['Old Manali and home', 'Temple, breakfast and the road back.', '2050'],
    ],
  ),
  'Chail Kufri Tour': T(
    'weekend',
    'snowtown.webp',
    0,
    'shimla',
    'Chail Kufri Tour Package, 3 Days',
    'Chail and Kufri tour package for 3 days with private cab and driver. A quiet hill weekend near Shimla. See the day plan and full price.',
    'Shimla’s quieter neighbours, for people who want trees more than traffic.',
    [
      ['Arrive in Chail', 'The palace, cedar roads and an early night.', '2250'],
      ['Kufri and Shimla', 'Snow views at Kufri and an evening on the Ridge.', '2720'],
      ['Naldehra and home', 'A forest walk and an easy drive down.', '2044'],
    ],
  ),
};

export const included = 'Stay for every night of the trip\nPrivate cab for all days\nDriver, fuel and trip planning';
export const notIncluded = 'Meals\nEntry tickets and activities\nPersonal expenses';

export const packing =
  'Warm jacket and one thermal layer\nShoes with grip, plus spare socks\nSunglasses and sunscreen\nTablets for travel sickness on hill bends\nPhoto ID for every adult';

export const tripFaqs = [
  ['Can we change a stop?', 'Yes, it is your own cab. Ask before pickup so we can check the road and timing.'],
  [
    'Is it fine for grandparents and small children?',
    'Tell us their ages when you ask. We suggest shorter drives and more stops, and we say so if a route is too high or too long.',
  ],
];

export const highFaqs = [
  ['Which cab do we get?', 'An SUV. We do not send sedans on this road.'],
  [
    'What about altitude?',
    'The plan climbs in steps. Tell us about any heart, lung or pregnancy concern first, and speak to your doctor before you book.',
  ],
  [
    'What if the road closes?',
    'If we cancel for snow, landslides or a closed road, you choose new dates for free or a full refund of what you paid us.',
  ],
];

export const roads = [
  [
    'Atal Tunnel',
    'Manali to Lahaul',
    3100,
    '1,2,3,4,5,6,7,8,9,10,11,12',
    'Heavy snow can stop traffic for a day or two.',
  ],
  ['Jalori Pass', 'Banjar to Ani', 3120, '4,5,6,7,8,9,10,11,12', 'Steep and narrow. Best in a smaller cab.'],
  ['Rohtang Pass', 'Above Manali', 3978, '6,7,8,9,10,11', 'Needs a permit and has a daily vehicle limit.'],
  ['Kunzum Pass', 'Lahaul to Spiti', 4590, '6,7,8,9,10', 'Rough road. Kaza can also be reached through Kinnaur.'],
  ['Baralacha La', 'Manali to Leh road', 4890, '6,7,8,9', 'Plan a night in between to get used to the height.'],
  ['Sach Pass', 'Chamba to Pangi', 4420, '7,8,9,10', 'For experienced mountain drivers only.'],
];

export const guides = [
  {
    slug: 'packing-for-snow-in-himachal',
    title: 'Packing for snow, without overpacking',
    summary: 'Five layers that work from December to February, and what to leave at home.',
    image: 'snowtown.webp',
    seo_title: 'What to Pack for Snow in Himachal',
    seo_description:
      'A short packing list for Manali and Shimla in winter: the five layers that work, what to leave at home and what you can hire there.',
    body: 'Most guests bring one huge jacket and then feel hot in the cab. Thin layers work better, because you can take them off on the drive and put them back on at the viewpoint.\n\n## Wear it in this order\n\n- A thermal top and bottom, close to the skin\n- A fleece or wool sweater\n- A jacket that stops wind and water\n- Two pairs of socks, the thicker one outside\n- Cap, gloves and a neck warmer in your pocket, not your suitcase\n\n## Leave these at home\n\nNew shoes you have not walked in, white sneakers and hard suitcases. Soft bags fit a hill cab much better.\n\n## You can hire the rest\n\nSnow boots and suits are easy to hire near Solang Valley. Check the zip and the soles before you pay.\n\nPlanning a winter trip? See our [Manali tour package](/trips/manali-tour) or check [which roads are open](/roads).',
  },
  {
    slug: 'delhi-to-manali-by-road',
    title: 'Delhi to Manali by road: how to split the long drive',
    summary: 'Distance, time, and where to break the journey.',
    image: 'road.webp',
    seo_title: 'Delhi to Manali by Road: Distance, Time and Stops',
    seo_description:
      'Delhi to Manali is about 550 km and takes 12 to 14 hours by road. See where to stop, when to start and when to split it over two days.',
    body: 'Delhi to Manali is about 550 km. In a private cab it takes 12 to 14 hours, longer on holiday weekends and in heavy rain or snow.\n\n## One day or two?\n\nOne long day works if everyone travels well and you start before sunrise. Break it into two if you have small children or older parents. Chandigarh is the easy halfway city: from there Manali is about 300 km, or 8 to 9 hours.\n\n## A simple plan\n\n- Leave Delhi around 5 am, before the city wakes up\n- Breakfast on the highway in Haryana\n- Lunch near Chandigarh or Bilaspur\n- Reach the Kullu valley by late afternoon\n- Arrive in Manali for dinner\n\n## Which season is easiest?\n\nMarch to June and October to November are the smoothest. From July to September, rain can bring landslides, so keep a spare day. In winter, start early so you finish the last climb in daylight.\n\nSee cab prices for [Delhi to Manali](/cabs/delhi-to-manali), or make it a full holiday with our [Manali tour package](/trips/manali-tour).',
  },
  {
    slug: 'shimla-or-manali-for-first-trip',
    title: 'Shimla or Manali for a first trip?',
    summary: 'A plain comparison by time, season and who is travelling.',
    image: 'church.webp',
    seo_title: 'Shimla or Manali: Which Is Better for a First Trip?',
    seo_description:
      'Shimla or Manali? Compare the drive, height, snow and things to do, and see which one suits families, couples and short weekends.',
    body: 'If you have three days, choose Shimla. If you have four or more and want big mountains, choose Manali. With six days you can do both without rushing.\n\n## Choose Shimla if\n\n- You have a short weekend. It is about 350 km from Delhi, or 8 to 9 hours\n- You like walking, old buildings and cafés\n- You are travelling with grandparents and want a shorter drive\n\n## Choose Manali if\n\n- Snow, rivers and high passes are the reason you are going\n- You want paragliding or a day at Solang Valley\n- You have at least four days. It is about 550 km from Delhi, or 12 to 14 hours\n\n## What about snow?\n\nBoth towns can get snow from December to February. Manali usually gives you more ways to reach it, because Solang Valley and the Atal Tunnel are close.\n\nCompare the [Shimla tour package](/trips/shimla-tour), the [Manali tour package](/trips/manali-tour) and [both together in 6 days](/trips/shimla-manali-tour).',
  },
];

export const homeFaqs = [
  [
    'Can you plan a complete Himachal trip, not just a cab?',
    'Yes. We arrange the cab, stays, route timing and sightseeing order, for one town or several.',
  ],
  [
    'Which Himachal routes do you cover?',
    'Shimla, Manali, Dharamshala, Dalhousie, Spiti Valley, Kullu, Kasol, McLeod Ganj and Khajjiar, with pickup from Delhi, Chandigarh and nearby cities.',
  ],
  [
    'How do you suggest the right cab?',
    'By the number of people, luggage, route length, road and season. Families on long mountain routes are usually most comfortable in an SUV or Tempo Traveller.',
  ],
  [
    'Is the price confirmed before booking?',
    'Yes. You see the route, cab, fare, what is included and what is not before you confirm.',
  ],
  [
    'Do your drivers know mountain and snow roads?',
    'Yes. For snow and Spiti routes we also plan around road access and weather.',
  ],
];

const policy = {};

policy.cancellation = `Plans change, especially in the hills. This page explains how to cancel or move a trip after our team has confirmed it. Sending a request on this website is free, and you can withdraw it at any time.

## How to cancel

Message us on WhatsApp, call us or send an email with your name, enquiry number and travel date. We confirm every cancellation in writing.

## Refunds by notice period

Our website does not take any payment. If you have paid any amount directly to our team for a confirmed trip, this part of it comes back to you. Notice is counted from the time your message reaches us to your pickup time.

- 20 days or more: 100%
- 10 to 19 days: 75%
- 5 to 9 days: 50%
- Less than 5 days, or if you do not arrive: no refund

## Move your dates

You can move a confirmed trip once for free if you tell us at least 72 hours before pickup and the cab is available on the new dates. If the price is different on those dates, the difference applies. Any further change is treated as a cancellation and a new booking.

## If weather or roads stop the trip

If we cancel because of heavy snow, landslides, an official road closure or a vehicle problem we cannot fix, you choose new dates for free or a full refund of what you paid us. This applies whatever the notice period.

## If a trip ends early

If something outside anyone’s control ends a trip early, we refund the unused full days of the cab. Days already travelled, and hotel or permit costs already paid for you, cannot be refunded by us. We will help you ask those providers.

## When a refund reaches you

We send an approved refund within 5 to 7 working days of confirming it, in the same way you paid us.`;

export const policies = policy;

policy.terms = `These terms apply when you use this website, send us a request or travel with Himachal Safar. By sending a request or confirming a trip, you agree to them.

## Requests and bookings

Sending a request on this website is free and is not a booking. We save your request, give you an enquiry number and open WhatsApp so you can talk to our team. A trip or cab is booked only when our team confirms it to you in writing.

## Prices

- A package price is for one sedan for the whole trip, for up to 4 travellers. Bigger groups need a bigger cab, and we share that price on WhatsApp.
- Prices can be higher on busy dates. The website shows this when you choose your travel date.
- For your own plan, the website shows only an estimate. For special packages and one way or round trip cabs, our team shares the price.
- Each package page lists what is included and what is not.
- The final price is the one our team confirms to you on WhatsApp.

## Payment

This website does not take or ask for any payment. Our team agrees the payment details with you directly when your trip is confirmed. If a message asks you for money and you are not sure it is from us, call us on the numbers on our [contact page](/contact) first.

## Cancellations and changes

The rules for cancelling a trip or moving your dates are in our [cancellation and refund policy](/cancellation).

## During your trip

- Please give us correct names, phone numbers, dates and group size.
- Every adult should carry a photo ID.
- Snow, rain, traffic and road closures can change the route or timing. The driver may stop or change the route when it is not safe.
- Tell us before you book about any health concern, above all for high places such as Spiti.

## Liability

We arrange experienced drivers and well-kept vehicles. We are not liable for delays or losses caused by weather, road closures or other events outside our reasonable control.

## Governing law

These terms follow the laws of India, with jurisdiction in Himachal Pradesh.`;

policy.privacy = `This page explains what we collect when you use this website, why we need it and what you can ask us to do with it.

## What we collect

- Your name and mobile number, and your WhatsApp number or email if you give them
- Your trip details, such as the package, starting place, dates, time and number of travellers
- Any message or question you write to us
- Your IP address, used for a short time to stop spam and misuse

We do not ask for card, bank or UPI details on this website.

## How we use it

- To prepare your trip and price
- To reply to you by phone, WhatsApp or email
- To keep a record of your request and meet legal duties

## WhatsApp

After you send a trip or cab request, WhatsApp opens with your details already written. Nothing is sent there until you press Send. WhatsApp handles your messages under its own privacy policy.

## Cookies and visitor counting

We may use Google Analytics and Google Ads to see how many people visit and send a request. They can store cookies on your device. You can block or delete cookies in your browser, and the website will still work.

## Who sees your details

Our team sees your request. We share only what is needed with the driver, hotel or partner for your trip, and with authorities where the law requires it. We do not sell your details.

## Safety and storage

We use reasonable safeguards to protect your details. We keep them only as long as needed to serve you and meet legal duties.

## Your rights

You can ask us to show, correct or delete your details. Call us, message us on WhatsApp or write to us from our [contact page](/contact).`;

export const pages = [
  [
    '/',
    'Home',
    'Himachal Tour Packages with Private Cab',
    'Himachal tour packages from 3 to 9 days with private cab, driver and stay. See the full price for Manali, Shimla, Spiti and Dharamshala trips before you book.',
    null,
  ],
  [
    '/tours',
    'Tour types',
    'Himachal Tours: School, Family, Honeymoon & More',
    'Himachal tours for schools, offices, families, couples, trekkers and pilgrims. Pick your group and see private trips with cab, driver and stay.',
    null,
  ],
  [
    '/trips',
    'All trips',
    'Himachal Tour Packages: Prices and Day Plans',
    'Compare Himachal tour packages by price and days. Private cab, driver and stay on every trip, with the total for your group shown up front.',
    null,
  ],
  [
    '/destinations',
    'Destinations',
    'Places to Visit in Himachal Pradesh',
    'Manali, Shimla, Dharamshala, Dalhousie and Spiti: what to see, when to go and how long the drive takes from Delhi and Chandigarh.',
    null,
  ],
  [
    '/cabs',
    'Cabs',
    'One Way and Round Trip Cabs in Himachal',
    'Hire a private cab with a mountain driver in Himachal. One way and round trip cabs: sedans, SUVs and Tempo Travellers, with pickup from Delhi and Chandigarh.',
    null,
  ],
  [
    '/roads',
    'Roads',
    'Rohtang, Spiti and Leh Road Status by Month',
    'See when Rohtang Pass, Kunzum Pass, Sach Pass and the Manali to Leh road usually open and close, with the latest note from our drivers.',
    null,
  ],
  [
    '/guides',
    'Guides',
    'Himachal Travel Guides from Local Planners',
    'Short, practical guides on packing, road trips and choosing between hill towns, written by the people who plan the trips.',
    null,
  ],
  [
    '/stories',
    'Stories',
    'Traveller Stories and Reviews',
    'Reviews and photos from guests who travelled across Himachal with us, in their own words.',
    null,
  ],
  [
    '/about',
    'About us',
    'About Himachal Safar, Bilaspur Travel Planners',
    'Himachal Safar is a travel desk in Bilaspur, founded by Vishal Thakur and Abhishek Thakur. See how we plan safe private trips in the hills.',
    null,
  ],
  [
    '/contact',
    'Contact',
    'Contact Himachal Safar',
    'Call or WhatsApp Himachal Safar 24/7, or send your question. We are in Bilaspur, Himachal Pradesh.',
    null,
  ],
  [
    '/certificates',
    'Certificates',
    'Certificates and Registration',
    'Registration papers and certificates of Himachal Safar, a travel company in Bilaspur, Himachal Pradesh.',
    null,
  ],
  [
    '/find-my-trip',
    'Find my trip',
    'Find the Right Himachal Trip',
    'Choose your month, days and mood, and see the Himachal trips that fit.',
    null,
  ],
  [
    '/book',
    'Book',
    'Plan Your Himachal Trip',
    'Send your dates and group size. We check the road and reply on WhatsApp with a confirmed price.',
    null,
  ],
  [
    '/cancellation',
    'Cancellation and refunds',
    'Cancellation and Refund Policy',
    'How to cancel or move your Himachal trip, refunds by notice period, and what happens when weather or a closed road stops a trip.',
    policy.cancellation,
  ],
  [
    '/terms',
    'Terms',
    'Terms and Conditions',
    'The terms that apply when you send a request, book a package or cab, or travel with Himachal Safar.',
    policy.terms,
  ],
  [
    '/privacy',
    'Privacy',
    'Privacy Policy',
    'What Himachal Safar collects when you send a trip or cab request, how we use it, and how to have it corrected or deleted.',
    policy.privacy,
  ],
];

// Trip name: [starter total, price now, old price]. The old prices are samples. Set the real ones in the admin.
export const prices = {
  'Shimla Manali Tour': [15000, 14999, 17999],
  'Kinnaur Spiti Tour': [27000, 26999, 31999],
  'Spiti Valley Tour': [19600, 19499, 22999],
  'Dharamshala McLeod Ganj Tour': [8000, 7999, 9999],
  'Dalhousie Khajjiar Tour': [7200, 6999, 8499],
  'Shimla Tour': [5400, 5499, 6499],
  'Manali Tour': [8800, 8999, 10999],
  'Amritsar Dharamshala Tour': [11000, 10999, 12999],
  'Leh Ladakh Tour': [28000, 27999, 32999],
  'Kasol Kheerganga Tour': [6400, 6499, 7999],
  'Kullu Manali Tour': [11500, 11499, 13499],
  'Chail Kufri Tour': [5100, 4999, 5999],
};
