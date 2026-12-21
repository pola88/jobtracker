import { ChevronRight } from 'lucide-react';
import { ReactNode, useState } from 'react';

type CollapsibleGroupProps = {
  label: string;
  /** Keeps it open, so that no error stays hidden. */
  hasErrors: boolean;
  children: ReactNode;
};

export const CollapsibleGroup = ({
  label,
  hasErrors,
  children,
}: CollapsibleGroupProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <details
      open={isOpen || hasErrors}
      onToggle={(evt) => setIsOpen(evt.currentTarget.open)}
      className='group'
    >
      <summary className='flex cursor-pointer list-none items-center gap-1 rounded-sm py-1 text-sm font-semibold text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden'>
        <ChevronRight
          aria-hidden='true'
          className='size-4 transition-transform group-open:rotate-90'
        />
        {label}
      </summary>
      <div className='pt-3'>{children}</div>
    </details>
  );
};
