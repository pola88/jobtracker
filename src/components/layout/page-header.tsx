import { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description?: string;
  search?: ReactNode;
  /** Hidden on small screens, where the bottom bar has the main action. */
  actions?: ReactNode;
};

export const PageHeader = ({
  title,
  description,
  search,
  actions,
}: PageHeaderProps) => (
  <header className='flex flex-col gap-4 border-b bg-card px-5 py-5 md:flex-row md:items-center md:justify-between md:gap-6 md:px-8'>
    <div>
      <h1 className='text-2xl font-bold tracking-tight first-letter:uppercase'>
        {title}
      </h1>
      {description && (
        <p className='mt-1 text-sm text-muted-foreground'>{description}</p>
      )}
    </div>
    <div className='flex items-center gap-2.5'>
      {search}
      <div className='hidden shrink-0 md:block'>{actions}</div>
    </div>
  </header>
);
