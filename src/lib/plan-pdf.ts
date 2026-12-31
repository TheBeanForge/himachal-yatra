import 'server-only';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import { cached } from './cache';
import { getContact } from './contact';
import { getTrips, type Trip } from './content';
import { lines, monthRange, rs } from './format';
import { uploadDir } from './upload';

const INK = '#23272e';
const MUTE = '#535c68';
const GREEN = '#2c7a12';
const BLUE = '#0b57a4';
const LINE = '#dde6f0';
const PALE = '#fdf1d6';
const M = 44;
const root = (...p: string[]) => path.join(/*turbopackIgnore: true*/ process.cwd(), ...p);

const picture = (t: Trip) =>
  !t.photo
    ? root('public/assets/photos/ridge.webp')
    : t.photo.startsWith('site:')
      ? root('public/assets/photos', path.basename(t.photo.slice(5)))
      : path.join(uploadDir(), path.basename(t.photo));

/** The day plan a guest can keep: made from what the admin wrote for the trip, so it is never out of date. */
async function draw(t: Trip): Promise<Buffer> {
  const contact = await getContact();
  const regular = root('assets/fonts/Poppins-Regular.ttf');
  const bold = root('assets/fonts/Poppins-SemiBold.ttf');
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: M, left: M, right: M, bottom: 74 },
    bufferPages: true,
    font: regular,
    info: { Title: `${t.name}, ${t.days} days ${t.nights} nights`, Author: 'Himachal Safar' },
  });
  const parts: Buffer[] = [];
  const end = new Promise<Buffer>((ok, no) => {
    doc.on('data', (b: Buffer) => parts.push(b));
    doc.on('end', () => ok(Buffer.concat(parts)));
    doc.on('error', no);
  });
  const W = doc.page.width - M * 2;
  const bottom = () => doc.page.height - 74;
  const room = (h: number) => {
    if (doc.y + h > bottom()) doc.addPage();
  };
  const say = (s: string, size: number, color = INK, font = regular, o: PDFKit.Mixins.TextOptions = {}, x = M) =>
    doc
      .font(font)
      .fontSize(size)
      .fillColor(color)
      .text(s, x, doc.y, { width: W - (x - M), ...o });
  const tall = (s: string, size: number, font: string, width: number) =>
    doc.font(font).fontSize(size).heightOfString(s, { width });

  doc.image(root('public/assets/logo/logo-192.png'), M, M - 8, { width: 46 });
  doc
    .font(bold)
    .fontSize(17)
    .fillColor(BLUE)
    .text('Himachal Safar', M + 56, M - 6);
  doc
    .font(regular)
    .fontSize(9)
    .fillColor(MUTE)
    .text('Explore. Experience. Escape.', M + 56, M + 18);
  doc.y = M + 52;
  // A missing photo should never stop the plan from opening.
  const img = await sharp(picture(t))
    .resize(1100, 380, { fit: 'cover' })
    .jpeg({ quality: 78 })
    .toBuffer()
    .catch(() => null);
  if (img) {
    const y = doc.y;
    const h = (W * 380) / 1100;
    doc.save().roundedRect(M, y, W, h, 8).clip().image(img, M, y, { width: W }).restore();
    doc.y = y + h + 16;
  }
  say(t.name, 24, INK, bold);
  say(`${t.days} Days | ${t.nights} Nights`, 13, GREEN, bold);
  if (t.places.length) {
    doc.moveDown(0.3);
    say(t.places.join('  •  '), 11, MUTE);
  }
  doc.moveDown(0.5);
  if (t.sedan > 0) {
    const y = doc.y;
    let x = M;
    if (t.was > t.sedan) {
      doc
        .font(regular)
        .fontSize(14)
        .fillColor(MUTE)
        .text(rs(t.was), x, y + 5, { strike: true, lineBreak: false });
      x += doc.widthOfString(rs(t.was)) + 12;
    }
    doc.font(bold).fontSize(20).fillColor(INK).text(rs(t.sedan), x, y, { lineBreak: false });
    x += doc.widthOfString(rs(t.sedan)) + 8;
    doc
      .font(regular)
      .fontSize(11)
      .fillColor(MUTE)
      .text('per sedan, up to 4 travellers', x, y + 9, { lineBreak: false });
    doc.y = y + 40;
  }
  if (t.pickup) say(`Pickup: ${t.pickup}`, 11, MUTE);
  if (t.months.length) say(`Usually open: ${monthRange(t.months)}`, 11, MUTE);

  doc.moveDown(0.4);
  room(120);
  say('Day by day plan', 17, INK, bold);
  doc.moveDown(0.4);
  t.itinerary.forEach(([title, text = ''], i) => {
    const tw = W - 78;
    const h = Math.max(22, tall(title, 12.5, bold, tw)) + (text ? tall(text, 10.5, regular, tw) + 3 : 0) + 12;
    room(Math.min(h, 300));
    const top = doc.y;
    doc.roundedRect(M, top, 62, 22, 5).fill(PALE);
    doc
      .font(bold)
      .fontSize(11)
      .fillColor(GREEN)
      .text(`Day ${i + 1}`, M, top + 3.5, { width: 62, align: 'center', lineBreak: false });
    doc.y = top + 1;
    say(title, 12.5, INK, bold, {}, M + 78);
    if (text) {
      doc.y += 2;
      say(text, 10.5, MUTE, regular, {}, M + 78);
    }
    doc.y = Math.max(doc.y, top + 22) + 7;
    if (i < t.itinerary.length - 1)
      doc
        .moveTo(M + 78, doc.y)
        .lineTo(M + W, doc.y)
        .lineWidth(0.6)
        .stroke(LINE);
    doc.y += 8;
  });
  for (const [title, list] of [
    ['Included', lines(t.included)],
    ['Not included', lines(t.notIncluded)],
    ['What to pack', lines(t.packing)],
  ] as const) {
    if (!list.length) continue;
    doc.moveDown(0.3);
    room(62);
    say(title, 14, INK, bold);
    doc.y += 3;
    for (const l of list) {
      room(tall(l, 10.5, regular, W - 14));
      const at = doc.y;
      doc.circle(M + 4, at + 8, 1.8).fill(GREEN);
      doc.y = at;
      say(l, 10.5, INK, regular, {}, M + 14);
      doc.y += 2;
    }
  }
  doc.moveDown(0.6);
  room(40);
  say(
    'The plan can change with snow, rain or road closures. We share the final price and plan on WhatsApp before you travel.',
    9.5,
    MUTE,
  );

  const { start, count } = doc.bufferedPageRange();
  const call = [contact.phones.map(p => p.text).join('  |  '), contact.wa && 'WhatsApp or call to book']
    .filter(Boolean)
    .join('   ');
  for (let i = start; i < start + count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    const fy = doc.page.height - 48;
    doc
      .moveTo(M, fy - 8)
      .lineTo(M + W, fy - 8)
      .lineWidth(0.8)
      .stroke(LINE);
    doc.font(bold).fontSize(10).fillColor(BLUE).text(call, M, fy, { lineBreak: false });
    doc
      .font(regular)
      .fontSize(9)
      .fillColor(MUTE)
      .text(`Page ${i + 1} of ${count}`, M, fy + 1, { width: W, align: 'right', lineBreak: false });
  }
  doc.end();
  return end;
}

/** Kept for a minute like the pages, and cleared by every save in the admin. */
export const planPdf = cached('plan-pdf', async (slug: string) => {
  const t = (await getTrips()).find(x => x.slug === slug);
  return t?.itinerary.length ? draw(t) : null;
});
