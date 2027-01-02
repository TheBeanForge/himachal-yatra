import { JsonLd, PackageTabs } from '@/components/parts';
import { SpecialGrid } from '@/components/special-card';
import { getSpecials } from '@/lib/content';
import { crumbs, pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/special-packages');

export default async function Specials() {
  const list = await getSpecials();
  return (
    <>
      <JsonLd data={crumbs([['Special Packages', '/special-packages']])} />
      <section className="page-sec !mt-4 md:!mt-8">
        <h1 className="mb-1 md:mb-3">Special packages</h1>
        <div className="mb-4 md:mb-6">
          <PackageTabs on="special" />
        </div>
        <SpecialGrid list={list} />
      </section>
    </>
  );
}
