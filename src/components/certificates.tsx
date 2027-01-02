'use client';
import { BadgeCheckIcon, ExternalLinkIcon, EyeIcon, FileCheck2Icon, UserRoundIcon, XIcon } from 'lucide-react';
import Image from 'next/image';
import { Dialog } from 'radix-ui';
import { Button } from '@/components/ui/button';
import { popupBox, popupOverlay } from '@/components/ui/popup';

type Cert = { id: number; src: string; caption: string; logo?: string; title?: string; by?: string; detail?: string };

const PanArt = () => (
  <span
    aria-hidden
    className="flex aspect-16/10 w-22 flex-col justify-between rounded-md bg-navy p-1.5 text-white md:w-44 md:rounded-lg md:p-3"
  >
    <span className="text-[9px] leading-none font-bold tracking-wider md:text-sm md:leading-none">PAN CARD</span>
    <span className="flex items-center gap-1.5 md:gap-3">
      <span className="grid h-6 w-5 shrink-0 place-items-center rounded-sm bg-white text-sky md:h-12 md:w-10 md:rounded-md">
        <UserRoundIcon className="size-3.5 md:size-7" />
      </span>
      <span className="flex grow flex-col gap-1 md:gap-2">
        <span className="h-1 w-full rounded-full bg-white/90 md:h-1.5" />
        <span className="h-1 w-3/4 rounded-full bg-white/60 md:h-1.5" />
        <span className="h-1 w-1/2 rounded-full bg-white/60 md:h-1.5" />
      </span>
    </span>
  </span>
);

/** Equal cards. A tap opens the whole certificate on the same page. The caption is "Name, number". */
export function Certificates({ list }: { list: Cert[] }) {
  return (
    <ul className="grid auto-rows-fr grid-cols-1 gap-3 md:grid-cols-3 md:gap-6">
      {list.map(c => {
        const [first, ...rest] = c.caption.split(', ');
        const name = c.title || first;
        const number = rest.join(', ') || c.detail;
        return (
          <li key={c.id}>
            <Dialog.Root>
              <Dialog.Trigger className="pop flex h-full w-full cursor-pointer items-center card gap-3 p-2.5 text-left outline-none hover:border-sky focus-visible:ring-[3px] focus-visible:ring-ring/50 md:flex-col md:items-stretch md:gap-0 md:overflow-hidden md:p-0">
                <span className="flex w-26 shrink-0 items-center justify-center self-stretch rounded-xl bg-muted p-2 md:w-full md:self-auto md:rounded-none md:py-7">
                  {c.logo === 'pan' ? (
                    <PanArt />
                  ) : c.logo ? (
                    <Image
                      src={`/assets/icons/${c.logo}.webp`}
                      alt=""
                      width={320}
                      height={200}
                      sizes="(max-width:768px) 88px, 176px"
                      quality={75}
                      className="h-auto w-22 rounded-md md:w-44 md:rounded-lg"
                    />
                  ) : (
                    <FileCheck2Icon className="size-12 text-sky md:h-[110px] md:w-20" strokeWidth={1.4} aria-hidden />
                  )}
                </span>
                <span className="flex min-w-0 grow flex-col md:p-5">
                  <b className="text-md leading-snug font-semibold md:text-lg">{name}</b>
                  {c.by && (
                    <span className="mt-0.5 flex items-start gap-1 text-sm leading-snug font-medium text-primary md:mt-1 md:text-base">
                      <BadgeCheckIcon className="mt-px size-4 shrink-0 md:size-5" aria-hidden />
                      {c.by}
                    </span>
                  )}
                  {number && (
                    <span className="mt-0.5 text-xs break-words text-muted-foreground md:mt-1 md:mb-5 md:text-base">
                      {number}
                    </span>
                  )}
                  <span className="mt-2 flex items-center gap-1.5 self-start rounded-xl bg-sky px-3 py-1 text-sm font-semibold text-white md:mt-auto md:self-stretch md:justify-center md:py-2.5 md:text-base">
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
