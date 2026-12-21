import { ColumnDef, Table } from '@tanstack/react-table';

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  /** Null shows a skeleton until the first rows arrive. */
  data: TData[] | null;
  onRowClick?: (row: TData) => void;
  getRowClassName?: (row: TData) => string | undefined;
}

export interface DataTableSkeletonProps<TData> {
  table: Table<TData>;
}
