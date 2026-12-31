import { Hero, JsonLd, PackageTabs, SpecialCard, TripGrid } from '@/components/parts';
import { getSpecials } from '@/lib/content';
import { crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/special-packages');
export default async function Specials() {
  const list = await getSpecials();
  return <><JsonLd data={crumbs([['Special Packages', '/special-packages']])} />
    <Hero title="Special packages" text="Tours for groups, students, families, couples and senior citizens. Tell us your plan and we share the price on WhatsApp." crumbs={[['Tour Packages', '/trips'], ['Special Packages']]} />
    <section className="page-sec !mt-4"><PackageTabs on="special" /><TripGrid>{list.map(t => <SpecialCard key={t.id} t={t} />)}</TripGrid></section></>;
}
