'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ExternalLink } from 'lucide-react';

import { CompanyAvatar } from '@/components/company-avatar';
import { styles } from '@/components/data-table/styles';
import { InterviewStatus } from '@/components/interview-status';
import { Link } from '@/i18n/navigation';
import { daysFromNow, formatDate } from '@/lib/helpers/date';
import { type TFunction } from '@/lib/types';
import { InterviewDTO } from '@/lib/validators/interview';

import { SortHeader } from '../data-table/sort-header';
import { InterviewActions } from './actions';

export const getColumns = (
  t: TFunction,
  tTable: TFunction,
  locale: string,
): ColumnDef<InterviewDTO>[] => [
  {
    accessorKey: 'company',
    header: ({ column }) => <SortHeader column={column} text={t('company')} />,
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
    cell: ({ row }) => row.original.position || '-',
  },
  {
    accessorKey: 'date',
    header: ({ column }) => <SortHeader column={column} text={t('date')} />,
    cell: ({ row }) => {
      return (
        <span>{formatDate(row.original.date, 'yyyy LLL dd', locale)}</span>
      );
    },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <SortHeader column={column} text={t('status')} />,
    enableSorting: true,
    cell: ({ row }) => {
      return (
        <InterviewStatus
          // Remounts when the status was changed elsewhere, like in the modal.
          key={`${row.original.id}-${row.original.status}`}
          interviewId={row.original.id}
          status={row.original.status}
        />
      );
    },
  },
  {
    accessorKey: 'link',
    header: t('link'),
    cell: ({ row }) => {
      return row.original.link ? (
        <a
          target='_blank'
          href={row.original.link}
          rel='noopener noreferrer'
          onClick={(evt) => evt.stopPropagation()}
          className='flex gap-2 items-center'
        >
          {t('link')} <ExternalLink className='h-4 w-4' />
        </a>
      ) : (
        '-'
      );
    },
  },
  {
    accessorKey: 'updatedAt',
    header: ({ column }) => (
      <SortHeader column={column} text={t('updatedAt')} />
    ),
    cell: ({ row }) => {
      return <span>{daysFromNow(row.original.updatedAt, locale)}</span>;
    },
  },
  {
    accessorKey: '',
    header: tTable('actions'),
    cell: ({ row }) => {
      return (
        <InterviewActions className={styles.actions} interview={row.original} />
      );
    },
  },
];
