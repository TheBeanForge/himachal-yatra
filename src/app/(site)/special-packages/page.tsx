import { JsonLd, PackageTabs, SpecialCard, TripGrid } from '@/components/parts';
import { getSpecials } from '@/lib/content';
import { crumbs, pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/special-packages');

export default async function Specials() {
  const list = await getSpecials();
  return (
    <>
      <JsonLd data={crumbs([['Special Packages', '/special-packages']])} />
      <h1 className="sr-only">Special packages</h1>
      <section className="page-sec !mt-4 md:!mt-8">
        <div className="mb-4 md:mb-6">
          <PackageTabs on="special" />
        </div>
        <TripGrid>
          {list.map(t => (
            <SpecialCard key={t.id} t={t} />
          ))}
        </TripGrid>
      </section>
    </>
  );
}
