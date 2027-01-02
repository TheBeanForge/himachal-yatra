'use client';
import { ChevronDownIcon, MenuIcon, MessageCircleIcon, PhoneIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { Contact } from '@/lib/contact';
import { waHref } from '@/lib/format';

const MAIN = [
  ['/', 'Home'],
  ['/trips', 'Tour Packages'],
  ['/cabs', 'One Way & Round Trip'],
  ['/certificates', 'Certificates'],
  ['/contact', 'Contact Us'],
];

const TOURS = [
  ['/trips', 'Signature Packages'],
  ['/special-packages', 'Special Packages'],
];

/** The phone menu is one plain list, with both kinds of package in it. */
const PHONE_MENU = MAIN.flatMap(item => (item[0] === '/trips' ? TOURS : [item]));

export function Header({ contact }: { contact: Contact }) {
  // After a mouse click the menu button should not keep the keyboard outline.
  const byMouse = useRef(false);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const here = (h: string) => (path === h || (h !== '/' && path.startsWith(h + '/')) ? ('page' as const) : undefined);
  const phone = contact.phones[0];
  const tours = here('/trips') || here('/special-packages');
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white">
      <div className="mx-auto flex h-13 max-w-7xl items-center gap-4 px-4 md:h-16 lg:h-20">
        <Link href="/" className="mr-auto flex items-center gap-2.5 no-underline">
          <Image
            src="/assets/logo/logo-192.png"
            alt=""
            width={48}
            height={48}
            className="size-8 md:size-11 lg:size-12"
          />
          <span className="leading-tight">
            <b className="block text-base leading-tight font-semibold tracking-[0.12em] text-sky uppercase lg:text-xl">
              Himachal Safar
            </b>
            <span className="block text-xs text-sky">Explore. Experience. Escape.</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 font-semibold lg:flex">
          {MAIN.map(([h, t]) =>
            h === '/trips' ? (
              <DropdownMenu key={h}>
                <DropdownMenuTrigger
                  aria-current={tours}
                  onPointerDown={() => {
                    byMouse.current = true;
                  }}
                  onKeyDown={() => {
                    byMouse.current = false;
                  }}
                  className="focus-visible:!outline-none focus-visible:border-sky focus-visible:bg-secondary flex cursor-pointer items-center gap-1 border-b-2 border-transparent py-2 font-semibold hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
                >
                  {t}
                  <ChevronDownIcon className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  onKeyDown={() => {
                    byMouse.current = false;
                  }}
                  onCloseAutoFocus={e => {
                    if (byMouse.current) e.preventDefault();
                  }}
                >
                  {TOURS.map(([to, name]) => (
                    <DropdownMenuItem key={to} asChild>
                      <Link href={to} aria-current={here(to)} className="aria-[current=page]:text-primary">
                        {name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                key={h}
                href={h}
                aria-current={here(h)}
                className="focus-visible:!outline-none focus-visible:border-sky focus-visible:bg-secondary border-b-2 border-transparent py-2 no-underline hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
              >
                {t}
              </Link>
            ),
          )}
        </nav>
        {phone && (
          <Button asChild variant="sky" className="hidden no-underline xl:inline-flex">
            <a href={phone.href}>
              <PhoneIcon />
              {phone.text}
            </a>
          </Button>
        )}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu" className="-mr-2 lg:hidden">
              <MenuIcon className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent
            aria-describedby={undefined}
            onOpenAutoFocus={e => {
              // The menu itself takes the focus, so no row starts with an outline.
              e.preventDefault();
              (e.currentTarget as HTMLElement).focus();
            }}
            className="w-[86%] gap-0 overflow-y-auto p-5 outline-none"
          >
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <nav aria-label="Menu" className="mt-9 flex flex-col">
              {PHONE_MENU.map(([h, t]) => (
                <Link
                  key={h}
                  href={h}
                  onClick={() => setOpen(false)}
                  aria-current={here(h)}
                  className="flex min-h-12 items-center text-lg font-medium no-underline aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                >
                  {t}
                </Link>
              ))}
            </nav>
            <Button asChild size="lg" className="mt-6 no-underline">
              <Link href="/book" onClick={() => setOpen(false)}>
                Send a request
              </Link>
            </Button>
            <div className="mt-3 flex flex-wrap justify-between gap-x-3">
              {contact.phones.map(p => (
                <a
                  key={p.href}
                  href={p.href}
                  className="flex min-h-11 items-center gap-1.5 text-sm font-medium whitespace-nowrap text-sky no-underline"
                >
                  <PhoneIcon className="size-4" />
                  {p.text}
                </a>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

/** Always within reach of the thumb on phones. On a laptop only WhatsApp floats. */
export function ContactBar({ contact, site }: { contact: Contact; site: string }) {
  const path = usePathname();
  const slug = path.match(/^\/trips\/([^/]+)$/)?.[1];
  const phone = contact.phones[0];
  const chat = contact.wa
    ? waHref(
        contact.wa,
        slug
          ? `Hi, I would like to know more about this tour: ${site}${path}`
          : 'Hi, I would like to plan a Himachal trip.',
      )
    : '';
  if (!phone && !chat && !slug) return null;
  return (
    <>
      <nav
        aria-label="Contact"
        className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-white px-3 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom,0px))] lg:hidden"
      >
        {phone && (
          <Button
            asChild
            variant="sky"
            className="flex-1 gap-1.5 px-1 text-md no-underline max-[359px]:gap-1 max-[359px]:text-xs"
          >
            <a href={phone.href}>
              <PhoneIcon />
              Call
            </a>
          </Button>
        )}
        {chat && (
          <Button
            asChild
            variant={slug ? 'secondary' : 'default'}
            className="flex-1 gap-1.5 px-1 text-md no-underline max-[359px]:gap-1 max-[359px]:text-xs"
          >
            <a href={chat} target="_blank" rel="noopener">
              <MessageCircleIcon />
              WhatsApp
            </a>
          </Button>
        )}
        {slug && (
          <Button asChild className="flex-1 gap-1.5 px-1 text-md no-underline max-[359px]:gap-1 max-[359px]:text-xs">
            <Link href={`/book?trip=${slug}`}>Book Today</Link>
          </Button>
        )}
      </nav>
      {chat && (
        <Button
          asChild
          size="icon"
          className="fixed right-5 bottom-5 z-30 hidden rounded-full border border-white/40 shadow-lg md:size-14 lg:inline-flex"
        >
          <a href={chat} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp" title="WhatsApp">
            <MessageCircleIcon className="size-7" />
          </a>
        </Button>
      )}
    </>
  );
}
