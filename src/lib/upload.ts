import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const uploadDir = () =>
  path.join(/*turbopackIgnore: true*/ path.resolve(process.env.UPLOAD_DIR || './uploads'), 'photos');

const MAX = 7 * 1024 * 1024;

/** Checks the real file, shrinks it and stores it as WebP. Returns the new file name. */
export async function savePhoto(file: File, hint = 'photo'): Promise<string> {
  if (file.size > MAX) throw new Error('That photo is over 7 MB. Please choose a smaller one.');
  const img = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 });
  const m = await img.metadata().catch(() => null);
  if (!m || !['jpeg', 'png', 'webp', 'avif', 'heif'].includes(m.format || ''))
    throw new Error('Please choose a JPG, PNG or WebP photo.');
  const name = `${
    hint
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'photo'
  }-${randomBytes(4).toString('hex')}.webp`;
  await mkdir(uploadDir(), { recursive: true });
  await img
    .rotate()
    .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(path.join(uploadDir(), name));
  return name;
}
