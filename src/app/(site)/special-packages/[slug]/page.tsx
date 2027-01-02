import { redirect } from 'next/navigation';
import { getSpecials } from '@/lib/content';
import { gone } from '@/lib/gone';

/** The packages are chosen on the list, so this address leads there. */
export default async function SpecialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await getSpecials()).some(t => t.slug === slug)) return gone(`/special-packages/${slug}`);
  redirect(`/special-packages#${slug}`);
}
