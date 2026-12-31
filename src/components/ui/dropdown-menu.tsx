import * as React from 'react';
import { cn } from 'cn';
import { DropdownMenu as Menu } from 'radix-ui';

// Not modal, so the page behind does not shift when it opens.
const DropdownMenu = (props: React.ComponentProps<typeof Menu.Root>) => <Menu.Root modal={false} {...props} />;
const DropdownMenuTrigger = Menu.Trigger;
function DropdownMenuContent({ className, sideOffset = 8, ...props }: React.ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={sideOffset}
        className={cn('z-50 min-w-60 rounded-xl border border-border bg-white p-1.5 shadow-lg', className)}
        {...props}
      />
    </Menu.Portal>
  );
}
function DropdownMenuItem({ className, ...props }: React.ComponentProps<typeof Menu.Item>) {
  return (
    <Menu.Item
      className={cn(
        'flex min-h-11 items-center rounded-lg px-3 font-semibold no-underline outline-none data-highlighted:bg-secondary data-highlighted:text-primary',
        className,
      )}
      {...props}
    />
  );
}
export { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger };
