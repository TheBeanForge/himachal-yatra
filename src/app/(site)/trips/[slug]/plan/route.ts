import { planPdf } from '@/lib/plan-pdf';

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pdf = /^[a-z0-9-]{1,160}$/.test(slug) ? await planPdf(slug) : null;
  if (!pdf) return new Response('This plan is not available.', { status: 404 });
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="himachal-safar-${slug}.pdf"`,
      'Cache-Control': 'public, max-age=60',
      'X-Robots-Tag': 'noindex',
    },
  });
}
