'use client';
import { ChevronDownIcon, MenuIcon, MessageCircleIcon, PhoneIcon, SendIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { Contact } from '@/lib/contact';
import { waHref } from '@/lib/format';
const MAIN = [['/', 'Home'], ['/trips', 'Tour Packages'], ['/cabs', 'One Way & Round Trip'], ['/certificates', 'Certificates'], ['/contact', 'Contact Us']];
const TOURS = [['/trips', 'Signature Packages'], ['/special-packages', 'Special Packages']];
export function Header({ contact }: { contact: Contact }) {
  const path = usePathname(), [open, setOpen] = useState(false), here = (h: string) => (path === h || (h !== '/' && path.startsWith(h + '/')) ? 'page' as const : undefined), phone = contact.phones[0], tours = here('/trips') || here('/special-packages');
  return <header className="sticky top-0 z-40 border-b border-border bg-white">
    <div className="mx-auto flex h-13 max-w-7xl items-center gap-4 px-4 md:h-16 lg:h-20">
      <Link href="/" className="mr-auto flex items-center gap-2.5 no-underline"><Image src="/brand/mark-96.png" alt="" width={48} height={48} className="size-8 md:size-11 lg:size-12" /><span className="leading-tight"><b className="block text-base leading-tight tracking-tight text-sky lg:text-xl">Himachal Safar</b><span className="block text-xs text-muted-foreground">Explore. Experience. Escape.</span></span></Link>
      <nav aria-label="Main" className="hidden items-center gap-6 font-semibold lg:flex">{MAIN.map(([h, t]) => h === '/trips' ? <DropdownMenu key={h}><DropdownMenuTrigger aria-current={tours} className="flex cursor-pointer items-center gap-1 border-b-2 border-transparent py-2 font-semibold hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary">{t}<ChevronDownIcon className="size-4" /></DropdownMenuTrigger><DropdownMenuContent align="start">{TOURS.map(([to, name]) => <DropdownMenuItem key={to} asChild><Link href={to} aria-current={here(to)} className="aria-[current=page]:text-primary">{name}</Link></DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
        : <Link key={h} href={h} aria-current={here(h)} className="border-b-2 border-transparent py-2 no-underline hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary">{t}</Link>)}</nav>
      {phone && <Button asChild variant="sky" className="hidden no-underline xl:inline-flex"><a href={phone.href}><PhoneIcon />{phone.text}</a></Button>}
      <Sheet open={open} onOpenChange={setOpen}><SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Open menu" className="-mr-2 lg:hidden"><MenuIcon className="size-6" /></Button></SheetTrigger>
        <SheetContent aria-describedby={undefined} className="w-[86%] gap-0 overflow-y-auto p-5"><SheetTitle className="mb-3 text-lg">Menu</SheetTitle>
          <nav aria-label="Menu" className="flex flex-col">{MAIN.map(([h, t]) => h === '/trips' ? <details key={h} open={!!tours} className="group border-b border-border"><summary aria-current={tours} className="flex cursor-pointer list-none items-center justify-between py-3 text-lg font-semibold aria-[current=page]:text-primary [&::-webkit-details-marker]:hidden">{t}<ChevronDownIcon className="size-5 group-open:rotate-180" /></summary><div className="mb-2 flex flex-col rounded-lg bg-muted px-3">{TOURS.map(([to, name]) => <Link key={to} href={to} onClick={() => setOpen(false)} aria-current={here(to)} className="flex min-h-11 items-center font-semibold no-underline aria-[current=page]:text-primary">{name}</Link>)}</div></details>
            : <Link key={h} href={h} onClick={() => setOpen(false)} aria-current={here(h)} className="border-b border-border py-3 text-lg font-semibold no-underline aria-[current=page]:text-primary">{t}</Link>)}</nav>
          <Button asChild size="lg" className="mt-5 no-underline"><Link href="/book" onClick={() => setOpen(false)}><SendIcon />Send a request</Link></Button>
          {contact.phones.map(p => <a key={p.href} href={p.href} className="mt-3 flex min-h-11 items-center gap-2 font-semibold text-sky no-underline"><PhoneIcon className="size-5" />{p.text}</a>)}</SheetContent></Sheet>
    </div></header>;
}
/** Always within reach of the thumb on phones. On a laptop only WhatsApp floats. */
export function ContactBar({ contact, site }: { contact: Contact; site: string }) {
  const path = usePathname(), slug = path.match(/^\/trips\/([^/]+)$/)?.[1], phone = contact.phones[0];
  const chat = contact.wa ? waHref(contact.wa, slug ? `Hi, I would like to know more about this tour: ${site}${path}` : 'Hi, I would like to plan a Himachal trip.') : '';
  if (!phone && !chat && !slug) return null;
  return <><nav aria-label="Contact" className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-white px-3 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom,0px))] lg:hidden">
    {phone && <Button asChild variant="sky" className="flex-1 gap-1.5 px-1 text-md no-underline max-[359px]:gap-1 max-[359px]:text-xs"><a href={phone.href}><PhoneIcon />Call</a></Button>}
    {chat && <Button asChild variant={slug ? 'secondary' : 'default'} className="flex-1 gap-1.5 px-1 text-md no-underline max-[359px]:gap-1 max-[359px]:text-xs"><a href={chat} target="_blank" rel="noopener"><MessageCircleIcon />WhatsApp</a></Button>}
    {slug && <Button asChild className="flex-1 gap-1.5 px-1 text-md no-underline max-[359px]:gap-1 max-[359px]:text-xs"><Link href={`/book?trip=${slug}`}>Book Today</Link></Button>}</nav>
    {chat && <Button asChild size="lg" className="fixed right-6 bottom-6 z-30 hidden rounded-full shadow-lg no-underline lg:inline-flex"><a href={chat} target="_blank" rel="noopener"><MessageCircleIcon className="size-6" />WhatsApp</a></Button>}</>;
}
