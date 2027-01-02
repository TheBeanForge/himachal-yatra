import { CarFrontIcon, CarIcon, MountainSnowIcon } from 'lucide-react';
import type { Trip } from '@/lib/content';
import { rs } from '@/lib/format';
import { highRoad } from '@/lib/packs';
import { sedanFits, type Cab } from '@/lib/quote';

/** Helps people pick a sedan or an SUV. It never promises that a car can reach a place, because that depends on the road that day. */
export function CarChoice({ t, cabs }: { t: Trip; cabs: Cab[] }) {
  const seats = cabs.map(c => c.seats).filter(n => n > 4 && n <= 8);
  const sedan = sedanFits(1, t.minSeats);
  const cars = [
    ...(sedan
      ? [
          {
            Icon: CarIcon,
            name: 'Sedan',
            fit: 'Up to 4 travellers',
            text: 'Comfortable for couples and small families with light bags.',
            price: t.sedan > 0 ? `${rs(t.sedan)} for the whole trip` : '',
          },
        ]
      : []),
    ...(seats.length
      ? [
          {
            Icon: CarFrontIcon,
            name: 'SUV',
            fit: `Up to ${Math.max(...seats)} travellers`,
            text: 'More space for people and bags, and it sits higher on rough roads.',
            price: 'We share the price after your request',
          },
        ]
      : []),
  ];
  if (!cars.length) return null;
  return (
    <section>
      <h2 className="mb-3 md:mb-4">{cars.length > 1 ? 'Sedan or SUV' : 'Your car'}</h2>
      <div className="card overflow-hidden">
        <ul className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          {cars.map(({ Icon, name, fit, text, price }) => (
            <li key={name} className="flex gap-3 p-4 md:gap-4 md:p-5">
              <Icon className="size-6 shrink-0 text-primary md:size-7" strokeWidth={1.7} aria-hidden />
              <div>
                <h3>
                  {name} <span className="font-medium text-muted-foreground">{fit.toLowerCase()}</span>
                </h3>
                <p className="mt-1 text-md text-muted-foreground">{text}</p>
                {price && <p className="mt-2 text-md font-semibold">{price}</p>}
              </div>
            </li>
          ))}
        </ul>
        {highRoad(t) && (
          <p className="flex gap-3 border-t border-border bg-secondary p-4 text-md md:gap-4 md:px-5">
            <MountainSnowIcon
              className="mt-0.5 size-6 shrink-0 text-orange-dark md:size-7"
              strokeWidth={1.7}
              aria-hidden
            />
            <span>
              <b>This route has high mountain roads.</b> Some parts can be narrow, rough, or closed by snow, rain or
              landslides. An SUV is often the more comfortable choice, but no car can be promised on every road. Ask us
              about the road condition before you choose.
            </span>
          </p>
        )}
      </div>
    </section>
  );
}
