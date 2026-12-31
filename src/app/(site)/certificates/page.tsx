import { ExternalLinkIcon, FileCheck2Icon } from 'lucide-react';
import Link from 'next/link';
import { Certificates } from '@/components/certificates';
import { JsonLd } from '@/components/parts';
import { Button } from '@/components/ui/button';
import { getGallery } from '@/lib/content';
import { photo } from '@/lib/format';
import { crumbs, pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/certificates');

const CHECK = [
  ['Himachal Tourism', 'https://eservices.himachaltourism.gov.in/certificate-validation'],
  ['Udyam (MSME)', 'https://udyamregistration.gov.in'],
];

/** Shows what the office uploads in the admin under Photos, in the Certificates page gallery. */
export default async function Page() {
  const list = await getGallery('certificates');
  return (
    <>
      <JsonLd data={crumbs([['Certificates', '/certificates']])} />
      <h1 className="sr-only">Certificates</h1>
      <section className="page-sec !mt-4 md:!mt-10">
        {list.length ? (
          <Certificates
            list={list.map(c => ({ id: c.id, src: photo(c.photo), caption: c.caption || 'Certificate' }))}
          />
        ) : (
          <div className="flex flex-col items-start gap-3 rounded-xl border border-border p-4 md:p-6">
            <FileCheck2Icon className="size-8 text-sky" strokeWidth={1.6} />
            <h2 className="text-2xl">Our certificates will be added here soon</h2>
            <p className="text-lg">Want to check our papers before you travel? Ask us.</p>
            <Button asChild className="no-underline">
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        )}
        <div className="mt-5 flex flex-col gap-3 rounded-xl bg-muted p-4 md:mt-8 md:px-6 lg:flex-row lg:items-center lg:justify-between">
          <p>
            <b>Check our registration yourself</b>
            <br />
            <span className="text-md">Use the numbers above on the government websites.</span>
          </p>
          <div className="grid grid-cols-2 gap-2 md:flex">
            {CHECK.map(([t, h]) => (
              <Button
                key={h}
                asChild
                variant="outline"
                className="border-sky px-2 text-sm text-sky no-underline md:px-5 md:text-base"
              >
                <a href={h} target="_blank" rel="noopener">
                  {t}
                  <ExternalLinkIcon className="size-4" />
                </a>
              </Button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
