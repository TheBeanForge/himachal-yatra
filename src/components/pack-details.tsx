import {
  BedDoubleIcon,
  CarFrontIcon,
  CheckIcon,
  InfoIcon,
  MapPinIcon,
  UsersRoundIcon,
  UtensilsIcon,
  XIcon,
  type LucideIcon,
} from 'lucide-react';
import { points } from '@/lib/packs';

/** The places as one line down the page, each with its sights as points. "Day 1" in a title shows as D1. */
export const Timeline = ({ stops }: { stops: string[][] }) => (
  <ol className="relative m-0 flex list-none flex-col gap-3 p-0 before:absolute before:inset-y-5 before:left-4 before:w-0.5 before:-translate-x-1/2 before:bg-primary/25 md:gap-4 md:before:left-5.5">
    {stops.map(([name, text = ''], i) => {
      const day = name.match(/^day\s*(\d+)\s*[:–-]?\s*/i);
      return (
        <li key={name} className="relative flex gap-3 md:gap-5">
          <span
            aria-hidden
            className="mt-2 grid size-8 shrink-0 place-items-center rounded-full bg-(--pine) text-sm font-bold text-white ring-4 ring-page md:size-11 md:text-lg"
          >
            {day ? `D${day[1]}` : i + 1}
          </span>
          <div className="flex-1 card p-3.5 md:p-5">
            {day && <p className="text-xs font-semibold text-primary uppercase">Day {day[1]}</p>}
            <h3 className="flex items-start gap-1.5 text-lg leading-snug md:text-xl">
              <MapPinIcon className="mt-0.5 size-4.5 shrink-0 text-primary md:size-5.5" aria-hidden />
              {day ? name.slice(day[0].length) : name}
            </h3>
            {text && (
              <ul className="m-0 mt-2.5 grid list-none gap-2 p-0 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3">
                {points(text).map(x => (
                  <li key={x} className="flex items-start gap-2.5 leading-snug">
                    <span
                      aria-hidden
                      className="mt-[0.3em] size-3 shrink-0 rounded-full border-3 border-primary bg-white"
                    />
                    {x}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      );
    })}
  </ol>
);

const ICONS: [RegExp, LucideIcon][] = [
  [/stay|hotel|room|accommodation/i, BedDoubleIcon],
  [/travel|transport|cab|vehicle/i, CarFrontIcon],
  [/meal|food|breakfast|dinner/i, UtensilsIcon],
  [/group|family|two|couple|pace/i, UsersRoundIcon],
];

/** Stay, travel and meals as cards, each with the icon that fits its title. */
export const StayCards = ({ list }: { list: string[][] }) => (
  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-5">
    {list.map(([name, text = '']) => {
      const Icon = ICONS.find(([re]) => re.test(name))?.[1] ?? InfoIcon;
      return (
        <div key={name} className="grid grid-cols-[auto_1fr] gap-x-3 card p-3.5 sm:block md:p-5">
          <span className="row-span-2 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary md:size-12">
            <Icon className="size-5 md:size-6" aria-hidden />
          </span>
          <dt className="font-semibold sm:mt-3 md:text-lg">{name}</dt>
          <dd className="m-0 text-sm leading-relaxed text-muted-foreground md:text-base">{text}</dd>
        </div>
      );
    })}
  </dl>
);

const MARKS = {
  yes: [CheckIcon, 'bg-primary text-white', 'bg-[#eff7ec] border-[#cfe5c6]'],
  no: [XIcon, 'bg-destructive text-white', 'bg-[#fdf2f0] border-[#f1d3cd]'],
  info: [InfoIcon, 'bg-orange-dark text-white', 'bg-secondary border-[#f2dfb4]'],
} as const;

/** A list in its own colour: ticks for what is included, crosses for what is not. */
export function MarkList({
  kind,
  title,
  list,
  wide = false,
}: {
  kind: keyof typeof MARKS;
  title?: string;
  list: string[];
  wide?: boolean;
}) {
  const [Icon, mark, box] = MARKS[kind];
  return (
    <div className={`rounded-2xl border p-4 md:p-6 ${box}`}>
      {title && <h3 className="mb-3 text-lg md:text-xl">{title}</h3>}
      <ul className={`m-0 grid list-none gap-2.5 p-0 ${wide ? 'sm:grid-cols-2 sm:gap-x-6' : ''}`}>
        {list.map(x => (
          <li key={x} className="flex items-start gap-2.5 leading-snug">
            <span className={`mt-px grid size-5 shrink-0 place-items-center rounded-full ${mark}`}>
              <Icon className="size-3.5" strokeWidth={3} aria-hidden />
            </span>
            {x}
          </li>
        ))}
      </ul>
    </div>
  );
}
