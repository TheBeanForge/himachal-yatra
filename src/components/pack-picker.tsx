'use client';
import { CheckIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { rs } from '@/lib/format';
import { points, startPack, type Pack } from '@/lib/packs';
import { packLook } from './pack-look';
import { BookLabel } from './special-card';

/** The fixed prices on a special card. Choose one, and the rest of the card opens only that package. */
export function PackPicker({ name, slug, packs }: { name: string; slug: string; packs: Pack[] }) {
  const [key, setKey] = useState(startPack(packs).key);
  const on = startPack(packs, key);
  return (
    <>
      <p className="mt-2 text-xs font-medium text-white/90">Choose one, per person</p>
      <div
        role="radiogroup"
        aria-label={`${name}: choose a package, price per person`}
        className="relative z-10 mt-4 grid auto-cols-fr grid-flow-col gap-1.5"
      >
        {packs.map(p => {
          const { Icon, color, fill } = packLook(p.name);
          return (
            <label
              key={p.key}
              className="group relative flex cursor-pointer flex-col rounded-lg border-2 border-white bg-white text-center text-xs leading-tight font-semibold has-checked:border-(--sun) has-checked:ring-1 has-checked:ring-(--sun) has-focus-visible:ring-3"
            >
              <input
                type="radio"
                name={`pack-${slug}`}
                value={p.key}
                checked={p.key === on.key}
                onChange={() => setKey(p.key)}
                className="sr-only"
              />
              {p.tag && (
                <span className="absolute -top-3.5 -right-0.5 rounded-sm bg-(--sun) px-1 py-0.5 text-[10px] leading-none font-bold text-(--night)">
                  {p.tag}
                </span>
              )}
              <span className={`rounded-t-md px-1 pt-1 pb-1.5 text-white ${color}`}>
                <span aria-hidden className="flex items-center justify-between">
                  <span className="grid size-4 place-items-center rounded-full border-2 border-white text-transparent group-has-checked:bg-white group-has-checked:text-(--brand)">
                    <CheckIcon className="size-3" strokeWidth={4} />
                  </span>
                  <Icon className={`size-4 ${fill ? 'fill-current' : ''}`} />
                </span>
                {p.name.replace(/ Package$/, '')}
              </span>
              <b className="py-1 text-[13px] whitespace-nowrap text-(--pine) @min-[17rem]:text-base">{rs(p.price)}</b>
            </label>
          );
        })}
      </div>
      <ul
        aria-live="polite"
        className="m-0 mt-2 flex min-h-9 list-none flex-wrap content-start gap-x-2.5 gap-y-0.5 p-0 text-xs leading-snug font-medium text-white"
      >
        {points(on.text).map(x => (
          <li key={x} className="flex items-center gap-1">
            <CheckIcon className="size-3.5 shrink-0 text-(--sun)" strokeWidth={4} aria-hidden />
            {x}
          </li>
        ))}
      </ul>
      <Link
        href={`/special-packages/${slug}/${on.key}`}
        aria-label={`Book ${name}, ${on.name}`}
        className="mt-1.5 block no-underline after:absolute after:inset-0"
      >
        <BookLabel />
      </Link>
    </>
  );
}
