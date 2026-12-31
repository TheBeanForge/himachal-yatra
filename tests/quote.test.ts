import assert from 'node:assert/strict';
import test from 'node:test';
import { pickCab, quote, type Rules } from '../src/lib/quote.ts';
import { addDays, clock, enquiryNo, isDate, slugify, waHref } from '../src/lib/format.ts';
const gst = { name: 'GST', type: 'percentage' as const, value: 5, apply_on: 'total' };
const rules: Rules = { cabs: [{ id: 1, name: 'Dzire', seats: 4, rate: 2500 }, { id: 2, name: 'Ertiga', seats: 6, rate: 3000 }, { id: 3, name: 'Innova', seats: 7, rate: 3500 }], taxes: [gst], seasons: [{ name: 'Peak', start_date: '2027-05-01', end_date: '2027-06-30', surcharge_pct: 15 }], advancePct: 25 };
const o = { perPerson: 15000, days: 6, people: 4, date: '2027-01-10' };
test('Shimla Manali for four matches the approved design', () => { const q = quote(rules, o); assert.deepEqual([q.tripCost, q.cabCost, q.tax, q.total, q.advance], [60000, 15000, 3750, 78750, 19687.5]); });
test('a tax entered twice is charged once', () => assert.equal(quote({ ...rules, taxes: [gst, { ...gst }] }, o).total, 78750));
test('busy season is added before tax', () => { const q = quote(rules, { ...o, date: '2027-05-01' }); assert.equal(q.seasonCost, 11250); assert.equal(q.total, 90562.5); });
test('season ends on its last day', () => assert.equal(quote(rules, { ...o, date: '2027-07-01' }).seasonPct, 0));
test('high roads never get a sedan', () => { assert.equal(pickCab(rules.cabs, 2, 7)?.name, 'Innova'); assert.equal(quote(rules, { ...o, cabId: 1, minSeats: 7 }).cab?.name, 'Innova'); });
test('a cab that is too small is replaced', () => assert.equal(quote(rules, { ...o, people: 6, cabId: 1 }).cab?.name, 'Ertiga'));
test('no cab is big enough', () => { const q = quote(rules, { ...o, people: 20 }); assert.equal(q.cab, null); assert.equal(q.cabCost, 0); });
test('dates and slugs', () => { assert.equal(addDays('2027-02-27', 3), '2027-03-02'); assert.equal(isDate('2027-02-30'), false); assert.equal(slugify('Dharamshala & McLeod Ganj'), 'dharamshala-mcleod-ganj'); });

test('enquiry numbers, times and WhatsApp links read correctly', () => {
  assert.equal(enquiryNo(125, 2027), 'HS-2027-000125');
  assert.equal(clock('00:05'), '12:05 AM');
  assert.equal(clock('14:30'), '2:30 PM');
  assert.equal(waHref('918219293478', 'Hi & hello'), 'https://wa.me/918219293478?text=Hi%20%26%20hello');
});
