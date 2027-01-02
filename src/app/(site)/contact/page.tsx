import {
  HeadsetIcon,
  MailIcon,
  MapPinIcon,
  MessageCircleIcon,
  MessageSquareTextIcon,
  PhoneIcon,
  type LucideIcon,
} from 'lucide-react';
import { BoxHead } from '@/components/box-head';
import { AskForm } from '@/components/forms';
import { JsonLd } from '@/components/parts';
import { getContact } from '@/lib/contact';
import { waHref } from '@/lib/format';
import { agencyLd, crumbs, pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/contact');

const Line = ({
  icon: Icon,
  label,
  text,
  strong,
}: {
  icon: LucideIcon;
  label: string;
  text: string;
  strong?: boolean;
}) => (
  <>
    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
      <Icon aria-hidden className="size-5" />
    </span>
    <span className="mr-auto min-w-0">
      <span className="block text-xs font-semibold text-primary">{label}</span>
      <span className={`block break-words text-foreground ${strong ? 'text-lg font-semibold' : 'text-md'}`}>
        {text}
      </span>
    </span>
  </>
);

export default async function Contact() {
  const c = await getContact();
  const card = 'card flex flex-col overflow-hidden';
  // The whole row can be tapped, not only the button.
  const row =
    'flex min-h-18 flex-1 items-center gap-3 border-t border-border px-3.5 py-3 no-underline first:border-t-0 md:px-5';
  const pill =
    'inline-flex h-11 w-28 shrink-0 items-center justify-center gap-2 rounded-xl text-md font-semibold text-white sm:w-34';
  return (
    <>
      <JsonLd data={crumbs([['Contact Us', '/contact']])} />
      <JsonLd data={await agencyLd()} />
      <section className="page-sec grid grid-cols-1 gap-4 !mt-4 md:!mt-8 md:gap-5 lg:grid-cols-2 lg:gap-6">
        <h1 className="lg:col-span-2">Contact us</h1>
        <div className={card}>
          <BoxHead icon={HeadsetIcon} title="Talk to us" text="Open 24/7, every day" />
          <div className="flex flex-1 flex-col">
            {c.phones.map(p => (
              <a key={p.href} href={p.href} aria-label={`Call ${p.text}`} className={row}>
                <Line icon={PhoneIcon} label="Phone" text={p.text} strong />
                <span className={`${pill} bg-sky`}>
                  <PhoneIcon aria-hidden className="size-4.5" />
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
                <Line icon={MessageCircleIcon} label="WhatsApp" text="Chat with us" strong />
                <span className={`${pill} bg-primary`}>
                  <MessageCircleIcon aria-hidden className="size-4.5" />
                  Chat
                </span>
              </a>
            )}
            {c.email && (
              <a href={`mailto:${c.email}`} className={row}>
                <Line icon={MailIcon} label="Email" text={c.email} />
              </a>
            )}
            <div className={row}>
              <Line icon={MapPinIcon} label="Office" text={c.place} />
            </div>
          </div>
        </div>
        <div className={card}>
          <BoxHead icon={MessageSquareTextIcon} title="Send a question" text="We reply on WhatsApp." />
          <AskForm />
        </div>
      </section>
    </>
  );
}
