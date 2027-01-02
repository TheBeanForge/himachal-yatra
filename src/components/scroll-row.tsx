'use client';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** One row of cards. Phones show one big card with the next one peeking in, to swipe. Larger screens match the cards in a TripGrid and get arrows. */
export function ScrollRow({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ left: false, right: false });
  const check = () => {
    const r = row.current;
    if (r) setMore({ left: r.scrollLeft > 8, right: r.scrollLeft + r.clientWidth < r.scrollWidth - 8 });
  };
  useEffect(() => {
    check();
    addEventListener('resize', check);
    return () => removeEventListener('resize', check);
  }, []);
  const move = (by: number) => {
    const r = row.current;
    const card = r?.firstElementChild;
    if (r && card) r.scrollBy({ left: by * card.clientWidth, behavior: 'smooth' });
  };
  const arrow =
    'absolute top-[38%] z-20 hidden sm:grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-border bg-white text-sky shadow-lg';
  return (
    <div className="relative">
      <div
        ref={row}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={check}
        className="no-bar -mx-4 -my-3 grid snap-x scroll-px-4 auto-cols-[80%] grid-flow-col gap-3 overflow-x-auto px-4 py-3 *:snap-start sm:auto-cols-[calc(50%-0.625rem)] sm:gap-5 lg:auto-cols-[calc(25%-0.9375rem)]"
      >
        {children}
      </div>
      {more.left && (
        <button type="button" aria-label="Previous packages" onClick={() => move(-1)} className={`${arrow} -left-2`}>
          <ChevronLeftIcon className="size-6" />
        </button>
      )}
      {more.right && (
        <button type="button" aria-label="More packages" onClick={() => move(1)} className={`${arrow} -right-2`}>
          <ChevronRightIcon className="size-6" />
        </button>
      )}
    </div>
  );
}
