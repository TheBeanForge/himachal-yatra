import { rs } from '@/lib/format';

/** The selling price, with the old price crossed out before it when the admin has set one. */
export const Price = ({ now, was }: { now: number; was?: number }) => (
  <>
    {!!was && was > now && (
      <>
        <span className="sr">Old price </span>
        <s className="was">{rs(was)}</s> <span className="sr">Price now </span>
      </>
    )}
    {rs(now)}
  </>
);
