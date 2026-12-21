import { ReactNode, useId } from 'react';

type TodayPanelProps = {
  title: string;
  /** Shown next to the title. */
  aside?: ReactNode;
  children: ReactNode;
};

export const TodayPanel = ({ title, aside, children }: TodayPanelProps) => {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className='panel self-start overflow-hidden'
    >
      <header className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-5 py-4'>
        <h2 id={titleId} className='font-bold'>
          {title}
        </h2>
        {aside}
      </header>
      {children}
    </section>
  );
};
