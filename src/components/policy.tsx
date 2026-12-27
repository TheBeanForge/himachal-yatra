import { notFound } from 'next/navigation';
import { getPages } from '@/lib/content';
import { nice } from '@/lib/format';
import { crumbs } from '@/lib/seo';
import { Hero, JsonLd, Prose } from './parts';
export async function Policy({ path }: { path: string }) {
  const p = (await getPages()).find(x => x.path === path); if (!p) notFound();
  return <><JsonLd data={crumbs([[p.name, path]])} /><Hero title={p.name} text={`Last updated ${nice(p.updated)}`} crumbs={[[p.name]]} /><section className="sec"><Prose text={p.body} /></section></>;
}
