import type { LucideIcon } from 'lucide-react';

/** The light blue top of a white box: an icon, a heading and one short line. */
export function BoxHead({
  icon: Icon,
  title,
  text,
  as: Title = 'h2',
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  as?: 'h1' | 'h2';
}) {
  return (
    <div className="flex items-center gap-3 bg-ice px-3.5 py-3 md:px-5 md:py-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-sky">
        <Icon aria-hidden className="size-6" />
      </span>
      <div className="min-w-0">
        <Title className="text-lg leading-snug font-semibold text-navy md:text-xl">{title}</Title>
        <p className="text-sm">{text}</p>
      </div>
    </div>
  );
}
