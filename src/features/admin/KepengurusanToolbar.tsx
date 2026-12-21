import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { ArrowUpDown, ChevronDown } from 'lucide-react';
import { Table } from '@tanstack/react-table';

export interface FilterOption {
  value: string;
  label: string;
}

interface Props<TData> {
  table: Table<TData>;
  globalFilter: string;
  setGlobalFilter: (v: string) => void;
  kepengurusanOptions?: FilterOption[];
  kepengurusanFilter?: string;
  onKepengurusanFilterChange?: (v: string) => void;
}

export function KepengurusanToolbar<TData>({
  table,
  globalFilter,
  setGlobalFilter,
  kepengurusanOptions,
  kepengurusanFilter = '',
  onKepengurusanFilterChange,
}: Props<TData>) {
  const sorting = table.getState().sorting;
  const activeSort = sorting[0];
  const isIdSort = activeSort?.id === 'id';

  const sortLabel = !activeSort
    ? 'Sort'
    : isIdSort
      ? activeSort.desc
        ? 'Terbaru'
        : 'Terlama'
      : activeSort.desc
        ? 'Z–A'
        : 'A–Z';

  return (
    <div className="bg-muted/40 flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* SEARCH */}
        <Input
          placeholder="Search..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="bg-muted h-11 max-w-xs min-w-[180px] text-base"
        />

        {/* FILTER BY KEPENGURUSAN */}
        {kepengurusanOptions && onKepengurusanFilterChange && (
          <select
            value={kepengurusanFilter}
            onChange={(e) => onKepengurusanFilterChange(e.target.value)}
            aria-label="Filter Kepengurusan"
            className="h-11 rounded-md border bg-white px-3 text-sm"
          >
            <option value="">Semua Kepengurusan</option>
            {kepengurusanOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex gap-3">
        {/* SORT BY COLUMN */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-11 px-5">
              <ArrowUpDown />
              Sort by
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => table.setSorting([{ id: 'id', desc: true }])}
            >
              Terbaru
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => table.setSorting([{ id: 'id', desc: false }])}
            >
              Terlama
            </DropdownMenuItem>
            {table
              .getAllColumns()
              .filter((c) => c.getCanSort() && c.id !== 'id')
              .map((column) => (
                <DropdownMenuItem
                  key={column.id}
                  onClick={() =>
                    table.setSorting([{ id: column.id, desc: false }])
                  }
                >
                  {String(column.columnDef.header)}
                </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* SORT DIRECTION */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="h-11 min-w-28 px-5"
              disabled={!activeSort}
            >
              {sortLabel}
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            {isIdSort ? (
              <>
                <DropdownMenuItem
                  onClick={() => table.setSorting([{ id: 'id', desc: true }])}
                >
                  Terbaru
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => table.setSorting([{ id: 'id', desc: false }])}
                >
                  Terlama
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem
                  onClick={() =>
                    activeSort &&
                    table.setSorting([{ ...activeSort, desc: false }])
                  }
                >
                  A – Z
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    activeSort &&
                    table.setSorting([{ ...activeSort, desc: true }])
                  }
                >
                  Z – A
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
