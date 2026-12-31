import assert from 'node:assert/strict';
import test from 'node:test';
import { pickCab, quote, sedanFits, type Rules } from '../src/lib/quote.ts';
import { addDays, clock, count, enquiryNo, isDate, runsOn, slugify, travelDate, waHref } from '../src/lib/format.ts';

const gst = { name: 'GST', type: 'percentage' as const, value: 5, apply_on: 'total' };

const rules: Rules = {
  cabs: [
    { id: 1, name: 'Dzire', seats: 4, rate: 2500 },
    { id: 2, name: 'Ertiga', seats: 6, rate: 3000 },
    { id: 3, name: 'Innova', seats: 7, rate: 3500 },
  ],
  taxes: [gst],
  seasons: [{ name: 'Peak', start_date: '2027-05-01', end_date: '2027-06-30', surcharge_pct: 15 }],
};

const o = { price: 0, days: 6, people: 4, date: '2027-01-10' };
const pack = { ...o, price: 18000 };

test('a package costs its sedan price, for one or four travellers', () => {
  for (const people of [1, 4]) {
    const q = quote(rules, { ...pack, people });
    assert.deepEqual([q.tripCost, q.cabCost, q.tax, q.total], [18000, 0, 0, 18000]);
  }
});

test('a sedan takes four travellers', () =>
  assert.deepEqual([sedanFits(4), sedanFits(5), sedanFits(2, 7)], [true, false, false]));

test('busy season is added to a package', () =>
  assert.equal(quote(rules, { ...pack, date: '2027-05-01' }).total, 20700));

test('an own plan is the cab day rate and tax', () => {
  const q = quote(rules, o);
  assert.deepEqual([q.cabCost, q.tax, q.total], [15000, 750, 15750]);
});

test('a tax entered twice is charged once', () =>
  assert.equal(quote({ ...rules, taxes: [gst, { ...gst }] }, o).total, 15750));

test('busy season is added before tax', () => {
  const q = quote(rules, { ...o, date: '2027-05-01' });
  assert.equal(q.seasonCost, 2250);
  assert.equal(q.total, 18112.5);
});

test('season ends on its last day', () => assert.equal(quote(rules, { ...o, date: '2027-07-01' }).seasonPct, 0));

test('high roads never get a sedan', () => {
  assert.equal(pickCab(rules.cabs, 2, 7)?.name, 'Innova');
  assert.equal(quote(rules, { ...o, cabId: 1, minSeats: 7 }).cab?.name, 'Innova');
});

test('a cab that is too small is replaced', () =>
  assert.equal(quote(rules, { ...o, people: 6, cabId: 1 }).cab?.name, 'Ertiga'));

test('no cab is big enough', () => {
  const q = quote(rules, { ...o, people: 20 });
  assert.equal(q.cab, null);
  assert.equal(q.cabCost, 0);
});

test('dates and slugs', () => {
  assert.equal(addDays('2027-02-27', 3), '2027-03-02');
  assert.equal(isDate('2027-02-30'), false);
  assert.equal(slugify('Dharamshala & McLeod Ganj'), 'dharamshala-mcleod-ganj');
});

test('numbers from a link or form stay in range', () => {
  assert.equal(count('6', 50, 4), 6);
  assert.equal(count('900', 50, 4), 50);
  assert.equal(count('-3', 50, 4), 1);
  assert.equal(count(undefined, 50, 4), 4);
  assert.equal(count('abc', 50, 4), 4);
});

test('a travel date from a link must be real and not in the past', () => {
  assert.equal(travelDate('2027-02-10', '2027-02-01'), '2027-02-10');
  for (const bad of [undefined, '', '2027-01-31', '2027-02-30', ['2027-02-10', 'x']])
    assert.equal(travelDate(bad, '2027-02-01'), '2027-02-15');
});

test('a trip without months runs all year', () => {
  assert.equal(runsOn([], '2027-01-10'), true);
  assert.equal(runsOn([6, 7], '2027-06-10'), true);
  assert.equal(runsOn([6, 7], '2027-01-10'), false);
});

test('enquiry numbers, times and WhatsApp links read correctly', () => {
  assert.equal(enquiryNo(125, 2027), 'HS-2027-000125');
  assert.equal(clock('00:05'), '12:05 AM');
  assert.equal(clock('14:30'), '2:30 PM');
  assert.equal(waHref('918219293478', 'Hi & hello'), 'https://wa.me/918219293478?text=Hi%20%26%20hello');
});
