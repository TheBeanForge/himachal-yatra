import { MailIcon, MapPinIcon, MessageCircleIcon, PhoneIcon } from 'lucide-react';
import { AskForm } from '@/components/forms';
import { Hero, JsonLd } from '@/components/parts';
import { getContact } from '@/lib/contact';
import { waHref } from '@/lib/format';
import { agencyLd, crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/contact');
export default async function Contact() {
  const c = await getContact();
  const ways = [...c.phones.map(p => [PhoneIcon, 'Call', p.text, p.href] as const), ...(c.wa ? [[MessageCircleIcon, 'WhatsApp', 'Start a chat', waHref(c.wa, 'Hi, I would like to plan a Himachal trip.')] as const] : []), ...(c.email ? [[MailIcon, 'Email', c.email, `mailto:${c.email}`] as const] : [])];
  return <><JsonLd data={crumbs([['Contact Us', '/contact']])} /><JsonLd data={await agencyLd()} /><Hero title="Contact us" text="Call, WhatsApp or send your question. We are here from 9am to 9pm, every day." crumbs={[['Contact Us']]} />
    <section className="page-sec grid grid-cols-1 items-start gap-8 !mt-4 lg:!mt-16 lg:grid-cols-2 lg:gap-12"><div><ul className="flex flex-col gap-2.5">{ways.map(([Icon, k, v, h]) => <li key={h}><a href={h} rel="noopener" className="flex min-h-14 items-center gap-3 md:min-h-18 md:gap-4 rounded-xl border border-border px-3.5 py-2 md:px-4 md:py-3 no-underline"><Icon className="size-5.5 shrink-0 md:size-7 text-sky" strokeWidth={1.7} /><span className="min-w-0"><span className="block text-sm text-muted-foreground">{k}</span><b className="block text-base break-words sm:text-lg">{v}</b></span></a></li>)}<li className="flex min-h-14 items-center gap-3 md:min-h-18 md:gap-4 rounded-xl border border-border px-3.5 py-2 md:px-4 md:py-3"><MapPinIcon className="size-5.5 shrink-0 md:size-7 text-sky" strokeWidth={1.7} /><span><span className="block text-sm text-muted-foreground">Office</span><b className="block text-lg">{c.place}</b></span></li></ul></div>
      <div className="rounded-xl bg-secondary p-4 sm:p-7"><AskForm /></div></section></>;
}
