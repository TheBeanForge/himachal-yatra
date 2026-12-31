'use client';
import { SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
/** One search by place. Results follow the typing, and without JavaScript it is a normal form with a button. */
export function PlaceSearch({ place, places, count, keep }: { place: string; places: string[]; keep: [string, string][]; count: number }) {
  const router = useRouter(), form = useRef<HTMLFormElement>(null), wait = useRef<ReturnType<typeof setTimeout>>(undefined), [busy, start] = useTransition();
  useEffect(() => () => clearTimeout(wait.current), []);
  const go = () => { clearTimeout(wait.current); if (!form.current) return; const q = new URLSearchParams(); for (const [k, x] of new FormData(form.current)) if (String(x).trim()) q.set(k, String(x).trim()); start(() => router.replace(`/trips${q.size ? `?${q}` : ''}`, { scroll: false })); };
  return <form ref={form} action="/trips" role="search" onSubmit={e => { e.preventDefault(); go(); }}>{keep.map(([k, x]) => <input key={k} type="hidden" name={k} value={x} />)}
    <div className="mx-auto flex max-w-2xl gap-2"><Input type="search" name="place" list="places" defaultValue={place} maxLength={60} autoComplete="off" enterKeyHint="search" aria-label="Search by destination" placeholder="Search a destination" onChange={() => { clearTimeout(wait.current); wait.current = setTimeout(go, 350); }} /><datalist id="places">{places.map(p => <option key={p} value={p} />)}</datalist><Button aria-label="Search" className="shrink-0"><SearchIcon /><span className="hidden sm:inline">Search</span></Button></div>
    <p role="status" className={`mt-3 mb-2.5 text-md font-semibold ${busy ? 'opacity-50' : ''}`}>{count} {count === 1 ? 'package' : 'packages'}{place && ` for ${place}`}</p></form>;
}
