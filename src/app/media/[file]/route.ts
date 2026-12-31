import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { uploadDir } from '@/lib/upload';

const TYPES: Record<string, string> = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  avif: 'image/avif',
  gif: 'image/gif',
};

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const type = TYPES[file.split('.').pop()?.toLowerCase() || ''];
  if (!type || !/^[\w][\w .()-]*$/.test(file) || file.includes('..')) return new Response('Not found', { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(path.join(/*turbopackIgnore: true*/ uploadDir(), file))), {
      headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
