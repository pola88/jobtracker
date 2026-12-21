import { ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description?: string;
  /** Hidden on small screens, where the bottom bar has the main action. */
  actions?: ReactNode;
};

export const PageHeader = ({
  title,
  description,
  actions,
}: PageHeaderProps) => (
  <header className='flex items-center justify-between gap-6 border-b bg-card px-5 py-5 md:px-8'>
    <div>
      <h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
      {description && (
        <p className='mt-1 text-sm text-muted-foreground'>{description}</p>
      )}
    </div>
    <div className='hidden shrink-0 md:block'>{actions}</div>
  </header>
);
