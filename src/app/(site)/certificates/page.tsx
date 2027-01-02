import { BadgeCheckIcon, ExternalLinkIcon, FileCheck2Icon, HandshakeIcon, ShieldCheckIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Certificates } from '@/components/certificates';
import { JsonLd } from '@/components/parts';
import { Button } from '@/components/ui/button';
import { getGallery } from '@/lib/content';
import { photo } from '@/lib/format';
import { PAN, REGISTERED } from '@/lib/registered';
import { crumbs, pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/certificates');

const CHECK = [
  ['Himachal Tourism', 'https://eservices.himachaltourism.gov.in/certificate-validation'],
  ['Udyam (MSME)', 'https://udyamregistration.gov.in'],
];

const PROMISES = [
  [HandshakeIcon, 'Trusted travel partner'],
  [BadgeCheckIcon, 'Government registered'],
  [ShieldCheckIcon, 'Safe & reliable service'],
] as const;

/** Shows what the office uploads in the admin under Photos, in the Certificates page gallery. */
export default async function Page() {
  const list = await getGallery('certificates');
  return (
    <>
      <JsonLd data={crumbs([['Certificates', '/certificates']])} />
      {/* Keep the light tint at 80% or more behind the words, so they are always easy to read. */}
      <section className="relative isolate overflow-hidden bg-ice">
        <Image
          src="/assets/photos/peaks.webp"
          alt=""
          fill
          sizes="100vw"
          quality={70}
          preload
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(#e4effbcc,#e4effbe6)]" />
        <div className="mx-auto flex max-w-7xl flex-col items-center px-4 pt-6 pb-18 text-center md:pt-12 md:pb-30">
          {list.length > 0 && (
            <p className="flex items-center gap-1.5 text-sm font-semibold text-primary md:gap-2 md:text-base">
              <ShieldCheckIcon className="size-4.5 md:size-5" aria-hidden />
              Officially Registered
            </p>
          )}
          <h1 className="mt-1.5 max-w-4xl md:mt-2">Our certificates and registration</h1>
          {list.length > 0 && (
            <p className="mt-2 max-w-[56ch] text-sm text-balance md:mt-3 md:text-lg">
              Proudly registered with the Ministry of Micro, Small & Medium Enterprises (MSME) and Himachal Tourism.
            </p>
          )}
        </div>
      </section>
      <section className="page-sec relative !-mt-12 md:!-mt-20">
        {list.length ? (
          <Certificates
            list={list.map(c => {
              const mark = [...REGISTERED, PAN].find(r => r.test.test(c.caption));
              return {
                id: c.id,
                src: photo(c.photo),
                caption: c.caption || 'Certificate',
                logo: mark?.logo,
                title: mark?.title,
                by: mark?.by,
                detail: mark === PAN ? PAN.detail : undefined,
              };
            })}
          />
        ) : (
          <div className="flex flex-col items-start gap-3 card p-4 md:p-6">
            <FileCheck2Icon className="size-8 text-sky" strokeWidth={1.6} />
            <h2>Our certificates will be added here soon</h2>
            <p className="text-lg">Want to check our papers before you travel? Ask us.</p>
            <Button asChild className="no-underline">
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        )}
        <div className="mt-5 flex flex-col gap-3 card p-4 md:mt-8 md:px-6 lg:flex-row lg:items-center lg:justify-between">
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
                className="border-sky px-2 text-sm text-sky no-underline max-[374px]:gap-1 max-[374px]:px-1 max-[374px]:text-xs md:px-5 md:text-base"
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
      <section data-band aria-labelledby="promise" className="mt-7 bg-ice lg:mt-16">
        <div className="mx-auto max-w-7xl px-4 py-7 text-center lg:py-14">
          <h2 id="promise">Your trust, our responsibility</h2>
          <p className="mx-auto mt-2 max-w-[60ch] text-md text-balance text-muted-foreground md:text-lg">
            Committed to providing reliable, transparent and professional travel services.
          </p>
          <ul className="mt-5 grid grid-cols-3 gap-2 md:mx-auto md:mt-8 md:max-w-4xl md:gap-5">
            {PROMISES.map(([Icon, text]) => (
              <li
                key={text}
                className="flex flex-col items-center gap-2 px-1 text-xs leading-snug font-semibold text-balance md:gap-3 md:text-lg"
              >
                <Icon className="size-7 text-primary md:size-9" strokeWidth={1.6} aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
