'use client';

import {
  flexRender,
  functionalUpdate,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';

import { useTranslations } from 'next-intl';

import { DataTableSkeleton } from '@/components/skeletons/data-table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

import { Pagination } from './pagination';
import { styles } from './styles';
import { DataTableProps } from './types';

const DataTable = <TData, TValue>({
  columns,
  data,
  onRowClick,
  pagination,
  onSortingChange,
  sorting,
  topRight,
}: DataTableProps<TData, TValue>) => {
  const t = useTranslations('table');
  const table = useReactTable({
    data: data ?? [],
    columns,
    manualSorting: true,
    state: {
      sorting,
    },
    enableSortingRemoval: false,
    enableMultiSort: false,
    getCoreRowModel: getCoreRowModel(),
    ...(pagination && {
      manualPagination: true,
      rowCount: pagination.countElement,
    }),
    onSortingChange: (updater) =>
      onSortingChange?.(functionalUpdate(updater, sorting ?? [])),
  });

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        {pagination && (
          <Select
            value={`${pagination.pageSize}`}
            onValueChange={(newPageSize) =>
              pagination.onPageSizeChange(Number(newPageSize))
            }
          >
            <SelectTrigger className='w-auto flex gap-2'>
              {t('show')}
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {topRight && <div>{topRight}</div>}
      </div>

      {!data && <DataTableSkeleton table={table} />}
      {data && (
        <Table>
          <TableHeader className={styles.tableHeader}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className={cn(styles.row, onRowClick && 'cursor-pointer')}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className={styles.noResults}
                >
                  {t('no_results')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {pagination && (
        <Pagination
          rowCount={table.getRowModel().rows.length}
          pagination={pagination}
        />
      )}
    </div>
  );
};

export default DataTable;
