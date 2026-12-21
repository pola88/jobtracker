import { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type DetailPanelProps = {
  title: string;
  /** Small screens show one panel at a time. */
  isSelected: boolean;
  className?: string;
  children: ReactNode;
};

export const DetailPanel = ({
  title,
  isSelected,
  className,
  children,
}: DetailPanelProps) => (
  <section
    aria-label={title}
    className={cn(
      'flex min-w-0 flex-col gap-4 px-5 py-6 lg:px-7',
      !isSelected && 'max-lg:hidden',
      className,
    )}
  >
    <h2 className='text-sm font-bold max-lg:sr-only'>{title}</h2>
    {children}
  </section>
);
