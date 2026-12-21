import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useTranslations } from 'next-intl';

import Button from '@/components/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const PAGE_SIZES = [10, 20, 30, 40, 50];

type PaginationProps = {
  /** Position of the first row of this page in the whole list, from 1. */
  firstRow: number;
  rowCount: number;
  total: number;
  pageSize: number;
  onPageSizeChange: (pageSize: number) => void;
  /** Undefined on the first page. */
  onPreviousPage?: () => void;
  /** Undefined on the last page. */
  onNextPage?: () => void;
};

export const Pagination = ({
  firstRow,
  rowCount,
  total,
  pageSize,
  onPageSizeChange,
  onPreviousPage,
  onNextPage,
}: PaginationProps) => {
  const t = useTranslations('table');

  return (
    <div className='flex items-center justify-between gap-3 py-3 text-sm text-muted-foreground md:border-t md:px-5'>
      <p>
        {t('summary', { from: firstRow, to: firstRow + rowCount - 1, total })}
      </p>
      <div className='flex items-center gap-2'>
        <Select
          value={`${pageSize}`}
          onValueChange={(newPageSize) => onPageSizeChange(Number(newPageSize))}
        >
          <SelectTrigger
            aria-label={t('page_size')}
            className='h-8 w-auto gap-1'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={`${size}`}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant='outline'
          size='icon'
          aria-label={t('previous_page')}
          onClick={onPreviousPage}
          disabled={!onPreviousPage}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant='outline'
          size='icon'
          aria-label={t('next_page')}
          onClick={onNextPage}
          disabled={!onNextPage}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
};
