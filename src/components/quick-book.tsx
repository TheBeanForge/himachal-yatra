'use client';
import { MessageCircleIcon, PhoneIcon, XIcon } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';
import type { Contact } from '@/lib/contact';
import { waHref } from '@/lib/format';
import { QuickForm, type QuickStart, type QuickTour } from './request-form';
import { Button } from './ui/button';
import { popupBox, popupOverlay } from './ui/popup';

/** Every Book Today link opens this form on the same page. Without JavaScript the link opens the full request page. */
export function QuickBook({ tours, contact, ads }: { tours: QuickTour[]; contact: Contact; ads: string }) {
  const [start, setStart] = useState<QuickStart | null>(null);
  const [picked, setPicked] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a');
      if (
        !a ||
        e.button ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        a.origin !== location.origin ||
        a.pathname !== '/book'
      )
        return;
      const q = new URLSearchParams(a.search);
      const tour = q.has('special') ? `special:${q.get('special')}` : q.get('trip');
      const found = tours.find(t => t.value === tour);
      if (!found) return;
      e.preventDefault();
      setPicked(found.value);
      setStart({
        tour: found.value,
        date: q.get('date') ?? '',
        people: Number(q.get('people')) || found.people,
        city: q.get('from') ?? '',
      });
    };
    document.addEventListener('click', click, true);
    return () => document.removeEventListener('click', click, true);
  }, [tours]);
  const name = tours.find(t => t.value === picked)?.name;
  return (
    <Dialog.Root
      open={!!start}
      onOpenChange={o => {
        if (!o) setStart(null);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className={popupOverlay} />
        <Dialog.Content
          ref={box}
          aria-describedby={undefined}
          onOpenAutoFocus={e => {
            e.preventDefault();
            box.current?.focus();
          }}
          onInteractOutside={e => e.preventDefault()}
          className={`${popupBox} max-h-[94dvh] max-w-lg`}
        >
          <div className="flex items-center gap-2 bg-[#0d2f5c]/90 py-2 pr-2 pl-4 text-white">
            <div className="mr-auto min-w-0">
              <Dialog.Title className="text-lg leading-snug md:text-xl">Plan your trip</Dialog.Title>
              <p className="text-sm text-white/80">Fill this in and we reply on WhatsApp.</p>
            </div>
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close"
                className="text-white hover:bg-white/15 hover:text-white"
              >
                <XIcon className="size-6" />
              </Button>
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto overscroll-contain p-4 md:p-5">
            {start && <QuickForm key={start.tour} tours={tours} start={start} ads={ads} onPick={setPicked} />}
            {(contact.wa || contact.phones.length > 0) && (
              <>
                <p className="my-3 flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                  or reach us directly
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {contact.wa && (
                    <Button asChild variant="secondary" className="col-span-2 no-underline">
                      <a
                        href={waHref(contact.wa, `Hi, I would like to know about ${name ?? 'a Himachal trip'}.`)}
                        target="_blank"
                        rel="noopener"
                      >
                        <MessageCircleIcon />
                        WhatsApp
                      </a>
                    </Button>
                  )}
                  {contact.phones.map(p => (
                    <Button
                      key={p.href}
                      asChild
                      variant="outline"
                      className={`gap-1.5 border-sky px-1 text-sm whitespace-nowrap text-sky no-underline ${contact.phones.length === 1 ? 'col-span-2' : ''}`}
                    >
                      <a href={p.href}>
                        <PhoneIcon className="size-4" />
                        {p.text}
                      </a>
                    </Button>
                  ))}
                </div>
              </>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
