import { MapPinIcon } from 'lucide-react';
import Image from 'next/image';
import type { Special } from '@/lib/content';
import { isPeople, posterPhoto, WIDE } from '@/lib/packs';
import { PackBadge } from './pack-look';

/** The top of the poster: the words on the sky, the group beside them. Sizes follow the width of the box (cqw), so it looks the same on all screens. */
export function PackHero({ t, badge }: { t: Special; badge: string }) {
  const [first, ...others] = t.name.split(' ');
  const rest = others.join(' ');
  const wide = t.photo === WIDE;
  // The other photos of people stand on the right, next to the words.
  const side = !wide && isPeople(t.photo);
  return (
    <>
      <div className="relative isolate aspect-1122/550 bg-linear-to-b from-[#d3e4f6] to-[#eef5fc]">
        <div
          className={`absolute inset-y-0 right-0 -z-10 ${side ? 'aspect-13/10 mask-l-from-65% mask-l-to-100%' : 'left-0'}`}
        >
          <Image
            src={posterPhoto(t.photo)}
            alt={`${t.name}, Himachal`}
            fill
            sizes="(max-width:1280px) 96vw, 1250px"
            quality={80}
            className={`object-cover ${side ? 'object-bottom' : ''}`}
          />
        </div>
        {!side && !wide && (
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-white from-20% via-white/80 via-50% to-transparent to-85%" />
        )}
        <div className={`flex h-full flex-col items-start justify-center pl-[3.4cqw] ${wide ? 'pb-[5cqw]' : ''}`}>
          <PackBadge
            name={badge}
            className="gap-[1.2cqw] rounded-full px-[2.4cqw] py-[0.9cqw] text-[max(12px,2.9cqw)] leading-tight @3xl:text-[2cqw]"
          />
          <h1
            id={`${t.slug}-name`}
            className="mt-[1.6cqw] text-[7.2cqw] leading-none font-bold text-(--pine) uppercase"
          >
            <span className="block">{first}</span>{' '}
            {rest && (
              <span className="mt-[0.6cqw] -ml-[0.4cqw] block w-fit rounded-full bg-(--pine) px-[2.6cqw] py-[1.1cqw] text-[5.7cqw] leading-none whitespace-nowrap text-white">
                {rest}
              </span>
            )}
          </h1>
          <p className="mt-[2cqw] hidden items-center @md:flex gap-[1.2cqw] text-[3.7cqw] leading-tight font-bold text-(--pine) @3xl:text-[2.9cqw]">
            <MapPinIcon className="size-[3.8cqw] shrink-0 @3xl:size-[3cqw]" strokeWidth={2.5} aria-hidden />
            Trip Highlights
          </p>
          <p className="mt-[0.6cqw] hidden max-w-[46cqw] @md:block text-[2.9cqw] leading-snug font-medium @3xl:text-[2cqw]">
            {t.places.join(', ')}
            {t.more && (
              <>
                <br />
                {t.more.split(/\s*•\s*/).join('–')}
              </>
            )}
          </p>
        </div>
      </div>
      {/* On phones the photo is too small for this line, so it stands below. */}
      <p className="flex items-start gap-1.5 bg-white px-3.5 py-2.5 text-sm font-medium @md:hidden">
        <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        {t.places.join(', ')}
        {t.more && `, ${t.more}`}
      </p>
    </>
  );
}
