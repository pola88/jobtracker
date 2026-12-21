import { ColumnDef } from '@tanstack/react-table';

import { CompanyAvatar } from '@/components/company-avatar';
import { styles } from '@/components/data-table/styles';
import { InterviewStatus } from '@/components/interview-status';
import { Link } from '@/i18n/navigation';
import { formatShortDate } from '@/lib/helpers/date';
import { type TFunction } from '@/lib/types';
import { InterviewListItemDTO } from '@/lib/validators/interview';

import { InterviewActions } from './actions';
import { NextStep } from './next-step';

export const getColumns = (
  t: TFunction,
  tTable: TFunction,
  locale: string,
): ColumnDef<InterviewListItemDTO>[] => [
  {
    accessorKey: 'company',
    header: t('company'),
    cell: ({ row }) => (
      <Link
        href={`/interviews/${row.original.id}`}
        // The list would load every application on it in advance.
        prefetch={false}
        // The row navigates too.
        onClick={(evt) => evt.stopPropagation()}
        className='flex items-center gap-2.5 font-semibold hover:underline'
      >
        <CompanyAvatar company={row.original.company} />
        {row.original.company}
      </Link>
    ),
  },
  {
    accessorKey: 'position',
    header: t('position'),
  },
  {
    accessorKey: 'date',
    header: t('date'),
    cell: ({ row }) => (
      <span className='text-muted-foreground'>
        {row.original.status !== 'saved' &&
          formatShortDate(row.original.date, locale)}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: t('status'),
    cell: ({ row }) => (
      <InterviewStatus
        // Remounts when the status was changed elsewhere.
        key={`${row.original.id}-${row.original.status}`}
        interviewId={row.original.id}
        status={row.original.status}
      />
    ),
  },
  {
    id: 'next_step',
    header: t('next_step'),
    cell: ({ row }) => <NextStep interview={row.original} />,
  },
  {
    id: 'actions',
    header: () => <span className='sr-only'>{tTable('actions')}</span>,
    cell: ({ row }) => (
      <InterviewActions className={styles.actions} interview={row.original} />
    ),
  },
];
