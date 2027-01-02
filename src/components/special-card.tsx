import { ArrowRightIcon, GraduationCapIcon, MapPinIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { Special } from '@/lib/content';
import { photo } from '@/lib/format';
import { isPeople } from '@/lib/packs';
import { PackPicker } from './pack-picker';

export const BookLabel = () => (
  <span className="pop mx-auto flex h-10 w-fit items-center justify-center gap-2 rounded-xl bg-(--sun) pr-1.5 pl-4 text-sm font-bold text-(--night)">
    Book Today
    <span className="grid size-7 place-items-center rounded-lg bg-(--night) text-white">
      <ArrowRightIcon className="size-4" strokeWidth={3} aria-hidden />
    </span>
  </span>
);

/** A special package as a tall photo with everything written on it. Fixed prices are chosen on the card itself. */
export function SpecialCard({ t }: { t: Special }) {
  const people = isPeople(t.photo);
  const [first, ...rest] = t.name.split(' ');
  return (
    <article id={t.slug} className="pop @container scroll-mt-20 overflow-hidden rounded-2xl shadow-md lg:scroll-mt-28">
      <div className="relative isolate flex h-full min-h-[max(28.5rem,140cqw)] flex-col justify-end overflow-hidden bg-(--pine) p-3">
        {/* Photos of people have a tall copy that fills the card without cutting anyone off. */}
        <Image
          src={people ? photo(t.photo).replace('.webp', '-tall.webp') : photo(t.photo)}
          alt=""
          fill
          sizes={people ? '(max-width:640px) 94vw, (max-width:768px) 48vw, 384px' : '(max-width:768px) 110vw, 600px'}
          quality={75}
          className={`-z-10 object-cover ${people ? 'object-top' : ''}`}
        />
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-[34cqw] bg-linear-to-b from-[#d6e7fa] from-30% to-transparent"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-7/10 bg-linear-to-t from-black/80 via-black/60 via-60% to-transparent"
        />
        <h3 className="absolute top-[min(5cqw,1rem)] left-[min(5cqw,1rem)] text-[min(12cqw,2.25rem)] leading-none font-bold text-(--pine) uppercase">
          <span className="flex items-center gap-[0.2em]">
            {first}
            {/student/i.test(first) && (
              <GraduationCapIcon className="size-[1.25em] rotate-12 fill-current" aria-hidden />
            )}
          </span>{' '}
          <span className="mt-1 block w-fit rounded-full bg-(--pine) px-[0.45em] py-[0.2em] text-[0.64em] leading-none whitespace-nowrap text-white">
            {rest.join(' ')}
          </span>
          <span aria-hidden className="mt-1.5 ml-1 block h-1 w-[3em] rounded-full bg-(--sun)" />
        </h3>
        {t.packs.length > 0 ? (
          <>
            <p className="flex items-start gap-1 text-xs leading-tight font-medium text-white">
              <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
              <span className="line-clamp-2">{t.places.join(' • ')}</span>
            </p>
            <PackPicker name={t.name} slug={t.slug} packs={t.packs} />
          </>
        ) : (
          <>
            <ul className="mt-2 flex flex-wrap gap-1">
              {[...t.places, ...(t.more ? [t.more] : [])].map(p => (
                <li
                  key={p}
                  className="flex items-center gap-1 rounded-full border border-white/40 bg-white/10 px-2 py-0.5 text-xs leading-snug font-medium text-white"
                >
                  <MapPinIcon className="size-3 shrink-0" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
            <Link
              href={`/book?special=${t.slug}`}
              aria-label={`Book ${t.name} today`}
              className="mt-2.5 block no-underline after:absolute after:inset-0"
            >
              <BookLabel />
            </Link>
          </>
        )}
      </div>
    </article>
  );
}

/** All special packages, as wide as the tour packages above them. A single last card stands in the middle. */
export const SpecialGrid = ({ list }: { list: Special[] }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 max-md:sm:*:last:odd:col-span-2 max-md:sm:*:last:odd:w-[calc(50%-0.625rem)] max-md:sm:*:last:odd:justify-self-center md:grid-cols-3 lg:grid-cols-4 lg:*:last:nth-[4n+1]:col-span-full lg:*:last:nth-[4n+1]:w-[calc(25%-0.9375rem)] lg:*:last:nth-[4n+1]:justify-self-center">
    {list.map(t => (
      <SpecialCard key={t.id} t={t} />
    ))}
  </div>
);
