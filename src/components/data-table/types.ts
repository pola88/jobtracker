import { ColumnDef, SortingState, Table } from '@tanstack/react-table';
import React from 'react';

/** A page without `onPreviousPage` or `onNextPage` is the first or the last one. */
export type TablePagination = {
  pageSize: number;
  countElement: number;
  onPageSizeChange: (pageSize: number) => void;
  onPreviousPage?: () => void;
  onNextPage?: () => void;
};

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  /** Null shows a skeleton until the first rows arrive. */
  data: TData[] | null;
  onRowClick?: (row: TData) => void;
  sorting?: SortingState;
  onSortingChange?: (sort: SortingState) => void;
  pagination?: TablePagination;
  topRight?: React.ReactNode;
}

export interface DataTableSkeletonProps<TData> {
  table: Table<TData>;
}
