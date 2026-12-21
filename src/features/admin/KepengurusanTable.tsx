'use client';

import { useKepengurusanTable } from './useKepengurusanTable';
import { FilterOption, KepengurusanToolbar } from './KepengurusanToolbar';
import { KepengurusanDataTable } from './KepengurusanDataTable';
import { KepengurusanPagination } from './KepengurusanPagination';
import { ColumnDef } from '@tanstack/react-table';

interface KepengurusanTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  kepengurusanOptions?: FilterOption[];
  kepengurusanFilter?: string;
  onKepengurusanFilterChange?: (v: string) => void;
}

export function KepengurusanTable<TData>({
  columns,
  data,
  kepengurusanOptions,
  kepengurusanFilter,
  onKepengurusanFilterChange,
}: KepengurusanTableProps<TData>) {
  const state = useKepengurusanTable(data, columns);

  return (
    <div className="grid h-[80vh] grid-rows-[auto_1fr_auto] overflow-hidden rounded-xl border">
      <KepengurusanToolbar
        {...state}
        kepengurusanOptions={kepengurusanOptions}
        kepengurusanFilter={kepengurusanFilter}
        onKepengurusanFilterChange={onKepengurusanFilterChange}
      />
      <KepengurusanDataTable
        table={state.table}
        rows={state.paginatedRows}
        columnsLength={columns.length}
      />
      <KepengurusanPagination
        pageSize={state.pageSize}
        setPageSize={state.setPageSize}
        currentPage={state.currentPage}
        setCurrentPage={state.setCurrentPage}
        start={state.start}
        end={state.end}
        total={state.sortedRows.length}
        totalPages={state.totalPages}
      />
    </div>
  );
}
