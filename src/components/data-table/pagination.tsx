import { useTranslations } from 'next-intl';

import Button from '@/components/button';

import { TablePagination } from './types';

type PaginationProps = {
  rowCount: number;
  pagination: TablePagination;
};

export const Pagination = ({ rowCount, pagination }: PaginationProps) => {
  const t = useTranslations('table');
  const { countElement, onPreviousPage, onNextPage } = pagination;

  return (
    <div className='flex justify-between p-4 border-t'>
      <div>{t('summary', { count: rowCount, total: countElement })}</div>
      <div className='flex items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          className='p-2'
          aria-label={t('previous_page')}
          onClick={onPreviousPage}
          disabled={!onPreviousPage}
        >
          {'<'}
        </Button>
        <Button
          variant='outline'
          size='sm'
          className='p-2'
          aria-label={t('next_page')}
          onClick={onNextPage}
          disabled={!onNextPage}
        >
          {'>'}
        </Button>
      </div>
    </div>
  );
};
