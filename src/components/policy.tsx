import { notFound } from 'next/navigation';
import { getPages } from '@/lib/content';
import { nice } from '@/lib/format';
import { crumbs } from '@/lib/seo';
import { JsonLd, Prose } from './parts';

export async function Policy({ path }: { path: string }) {
  const p = (await getPages()).find(x => x.path === path);
  if (!p) notFound();
  return (
    <>
      <JsonLd data={crumbs([[p.name, path]])} />
      <section className="page-sec !mt-4 md:!mt-8">
        <div className="card mx-auto max-w-4xl p-4 md:p-8 lg:p-10">
          <div className="mb-4 md:mb-6">
            <h1 className="text-2xl font-bold lg:text-4xl">{p.name}</h1>
            <p className="text-sm text-muted-foreground">Last updated {nice(p.updated)}</p>
          </div>
          <Prose text={p.body} />
        </div>
      </section>
    </>
  );
}
