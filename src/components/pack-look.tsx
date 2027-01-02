import { CrownIcon, StarIcon, WalletIcon } from 'lucide-react';

/** The colour and icon of a package, found from its name. Any other name looks like Standard. */
export const packLook = (name: string) =>
  /premium|luxury/i.test(name)
    ? { Icon: CrownIcon, color: 'bg-[#7d5c00]', fill: true }
    : /budget/i.test(name)
      ? { Icon: WalletIcon, color: 'bg-[#1d6a43]', fill: false }
      : { Icon: StarIcon, color: 'bg-sky', fill: true };

/** The package name as a badge, such as a gold crown for Premium. */
export function PackBadge({ name, className = '' }: { name: string; className?: string }) {
  const { Icon, color, fill } = packLook(name);
  return (
    <span className={`flex w-fit items-center font-semibold text-white ${color} ${className}`}>
      <Icon className={`size-[1.15em] shrink-0 ${fill ? 'fill-current' : ''}`} aria-hidden />
      {name}
    </span>
  );
}
