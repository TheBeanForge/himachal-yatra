'use client';
import { SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useTransition, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/** The package tabs, passed as children, with one search by place beside them. Results follow the typing, and without JavaScript it is a normal form with a button. */
export function PlaceSearch({
  place,
  places,
  count,
  keep,
  children,
}: {
  place: string;
  places: string[];
  keep: [string, string][];
  count: number;
  children: ReactNode;
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [busy, start] = useTransition();
  useEffect(() => () => clearTimeout(wait.current), []);
  const go = () => {
    clearTimeout(wait.current);
    if (!form.current) return;
    const q = new URLSearchParams();
    for (const [k, x] of new FormData(form.current)) if (String(x).trim()) q.set(k, String(x).trim());
    start(() => router.replace(`/trips${q.size ? `?${q}` : ''}`, { scroll: false }));
  };
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem] lg:items-end lg:gap-8">
        {children}
        <form
          ref={form}
          action="/trips"
          role="search"
          onSubmit={e => {
            e.preventDefault();
            go();
          }}
          className="flex"
        >
          {keep.map(([k, x]) => (
            <input key={k} type="hidden" name={k} value={x} />
          ))}
          <Input
            type="search"
            name="place"
            list="places"
            defaultValue={place}
            maxLength={60}
            autoComplete="off"
            enterKeyHint="search"
            aria-label="Search by destination"
            placeholder="Search a destination"
            className="rounded-r-none border-r-0"
            onChange={() => {
              clearTimeout(wait.current);
              wait.current = setTimeout(go, 350);
            }}
          />
          <datalist id="places">
            {places.map(p => (
              <option key={p} value={p} />
            ))}
          </datalist>
          <Button size="icon" aria-label="Search" className="h-11 w-12 shrink-0 rounded-l-none md:h-12">
            <SearchIcon />
          </Button>
        </form>
      </div>
      <p role="status" className={`mt-3 mb-2.5 text-md font-semibold md:mt-4 md:mb-3 ${busy ? 'opacity-50' : ''}`}>
        {count} {count === 1 ? 'package' : 'packages'}
        {place && ` for ${place}`}
      </p>
    </>
  );
}
