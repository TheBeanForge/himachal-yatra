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
        <div className="mx-auto flex max-w-7xl flex-col items-center px-4 pt-6 pb-18 text-center md:pt-12 md:pb-32">
          {list.length > 0 && (
            <p className="flex items-center gap-1.5 rounded-xl bg-primary text-white px-3.5 py-1.5 text-sm font-semibold md:gap-2 md:px-5 md:py-2 md:text-lg">
              <ShieldCheckIcon className="size-4.5 md:size-6" aria-hidden />
              Officially Registered
            </p>
          )}
          <h1 className="mt-3 max-w-4xl text-[26px] leading-tight font-bold tracking-tight text-balance md:mt-5 md:text-5xl lg:text-6xl">
            Your trusted travel company in <span className="text-orange">Himachal</span>
          </h1>
          {list.length > 0 && (
            <p className="mt-2 max-w-[56ch] text-sm text-balance md:mt-4 md:text-lg">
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
            <h2 className="text-2xl">Our certificates will be added here soon</h2>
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
          <h2 id="promise" className="text-[26px] leading-tight font-bold text-balance md:text-4xl lg:text-5xl">
            Your Trust, <span className="text-orange">Our Responsibility</span>
          </h2>
          <p className="mx-auto mt-2 max-w-[60ch] text-md text-balance md:mt-4 md:text-xl">
            Committed to providing reliable, transparent and professional travel services.
          </p>
          <ul className="mt-5 grid grid-cols-3 gap-2 text-foreground md:mx-auto md:mt-9 md:max-w-4xl md:gap-5">
            {PROMISES.map(([Icon, text]) => (
              <li
                key={text}
                className="pop flex flex-col items-center card gap-2 px-1.5 py-3.5 text-xs leading-snug font-semibold text-balance md:gap-3 md:py-7 md:text-lg"
              >
                <span className="grid size-11 place-items-center rounded-full bg-primary text-white md:size-16">
                  <Icon className="size-6 md:size-8" strokeWidth={1.8} aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
