'use client';
import { ExternalLinkIcon, EyeIcon, XIcon } from 'lucide-react';
import Image from 'next/image';
import { Dialog } from 'radix-ui';
import { Button } from '@/components/ui/button';
import { popupBox, popupOverlay } from '@/components/ui/popup';

type Cert = { id: number; src: string; caption: string };

/** Equal cards. A tap opens the whole certificate on the same page. The caption is "Name, number". */
export function Certificates({ list }: { list: Cert[] }) {
  return (
    <ul className="grid auto-rows-fr grid-cols-1 gap-3 md:grid-cols-3 md:gap-6">
      {list.map(c => {
        const [name, ...rest] = c.caption.split(', ');
        const number = rest.join(', ');
        return (
          <li key={c.id}>
            <Dialog.Root>
              <Dialog.Trigger className="pop flex h-full w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-white p-2.5 text-left shadow-sm outline-none hover:border-sky focus-visible:ring-[3px] focus-visible:ring-ring/50 md:flex-col md:items-stretch md:gap-0 md:overflow-hidden md:p-0">
                <span className="relative block aspect-16/10 w-28 shrink-0 overflow-hidden rounded-md border border-border bg-muted md:w-full md:rounded-none md:border-0 md:border-b">
                  <Image
                    src={c.src}
                    alt=""
                    fill
                    sizes="(max-width:768px) 224px, 400px"
                    quality={75}
                    className="object-cover object-top"
                  />
                </span>
                <span className="flex min-w-0 grow flex-col md:p-5">
                  <b className="text-md leading-snug md:text-xl">{name}</b>
                  {number && (
                    <span className="mt-0.5 text-xs break-words text-muted-foreground md:mt-1 md:text-base">
                      {number}
                    </span>
                  )}
                  <span className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-sky md:mt-auto md:pt-4 md:text-base">
                    <EyeIcon className="size-4 md:size-5" />
                    View certificate
                  </span>
                </span>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className={popupOverlay} />
                <Dialog.Content aria-describedby={undefined} className={`${popupBox} max-h-[92dvh] max-w-3xl`}>
                  <div className="flex items-center gap-2 border-b border-border py-1.5 pr-1.5 pl-4">
                    <Dialog.Title className="mr-auto text-md leading-snug md:text-lg">{name}</Dialog.Title>
                    <Button asChild variant="ghost" size="icon">
                      <a href={c.src} target="_blank" rel="noopener" aria-label="Open full size in a new tab">
                        <ExternalLinkIcon />
                      </a>
                    </Button>
                    <Dialog.Close asChild>
                      <Button variant="ghost" size="icon" aria-label="Close">
                        <XIcon className="size-6" />
                      </Button>
                    </Dialog.Close>
                  </div>
                  <div className="overflow-y-auto">
                    <Image
                      src={c.src}
                      alt={c.caption}
                      width={1600}
                      height={1000}
                      sizes="(max-width:800px) 94vw, 768px"
                      quality={75}
                      loading="eager"
                      className="h-auto w-full"
                    />
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </li>
        );
      })}
    </ul>
  );
}
