import { CrownIcon, StarIcon, WalletIcon } from 'lucide-react';

/** The colour and icon of a package, found from its name. Any other name looks like Standard. */
export const packLook = (name: string) =>
  /premium|luxury/i.test(name)
    ? { Icon: CrownIcon, color: 'bg-linear-to-br from-[#9a7400] to-[#765600]', fill: true }
    : /budget/i.test(name)
      ? { Icon: WalletIcon, color: 'bg-linear-to-br from-[#2f8a5b] to-[#1d6a43]', fill: false }
      : { Icon: StarIcon, color: 'bg-linear-to-br from-[#1a69b8] to-[#0b4a8c]', fill: true };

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
