import { MailIcon, MapPinIcon, MessageCircleIcon, PhoneIcon } from 'lucide-react';
import { AskForm } from '@/components/forms';
import { JsonLd } from '@/components/parts';
import { getContact } from '@/lib/contact';
import { waHref } from '@/lib/format';
import { agencyLd, crumbs, pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/contact');

export default async function Contact() {
  const c = await getContact();
  const row =
    'flex min-h-16 items-center justify-between gap-3 border-t border-border px-4 py-3 no-underline sm:px-6 lg:min-h-20';
  const pill =
    'inline-flex h-11 w-30 shrink-0 items-center justify-center gap-2 rounded-lg text-md font-semibold text-white sm:w-36';
  const small = 'flex min-h-12 items-center gap-3 border-t border-border px-4 py-2.5 text-md no-underline sm:px-6';
  // The whole row can be tapped, not only the button.
  return (
    <>
      <JsonLd data={crumbs([['Contact Us', '/contact']])} />
      <JsonLd data={await agencyLd()} />
      <h1 className="sr-only">Contact us</h1>
      <section className="page-sec grid grid-cols-1 items-start gap-5 !mt-4 md:!mt-8 lg:!mt-10 lg:grid-cols-2 lg:gap-8">
        <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
          <div className="px-4 py-3.5 sm:px-6 sm:py-5">
            <h2 className="text-2xl">Talk to us</h2>
            <p className="mt-0.5 text-md text-muted-foreground">Open 24/7, every day</p>
          </div>
          {c.phones.map(p => (
            <a key={p.href} href={p.href} aria-label={`Call ${p.text}`} className={row}>
              <b className="text-lg whitespace-nowrap sm:text-xl">{p.text}</b>
              <span className={`${pill} bg-sky`}>
                <PhoneIcon className="size-4.5" />
                Call
              </span>
            </a>
          ))}
          {c.wa && (
            <a
              href={waHref(c.wa, 'Hi, I would like to plan a Himachal trip.')}
              target="_blank"
              rel="noopener"
              aria-label="Chat with us on WhatsApp"
              className={row}
            >
              <b className="text-lg sm:text-xl">Chat with us</b>
              <span className={`${pill} bg-primary`}>
                <MessageCircleIcon className="size-4.5" />
                WhatsApp
              </span>
            </a>
          )}
          {c.email && (
            <a href={`mailto:${c.email}`} className={small}>
              <MailIcon className="size-5 shrink-0 text-sky" />
              <span className="min-w-0 break-words">{c.email}</span>
            </a>
          )}
          <p className={small}>
            <MapPinIcon className="size-5 shrink-0 text-sky" />
            {c.place}
          </p>
        </div>
        <div className="rounded-xl bg-secondary p-4 sm:p-6">
          <AskForm />
        </div>
      </section>
    </>
  );
}
