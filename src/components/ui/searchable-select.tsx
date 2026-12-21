'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface SearchableOption {
  value: string | number;
  label: string;
}

interface SearchableSelectProps {
  options: SearchableOption[];
  value?: string | number | null;
  query: string;
  onQueryChange: (value: string) => void;
  onSelect: (option: SearchableOption) => void;
  placeholder?: string;
  allowCreate?: boolean;
  className?: string;
}

export function SearchableSelect({
  options,
  value,
  query,
  onQueryChange,
  onSelect,
  placeholder = 'Ketik untuk mencari...',
  allowCreate = false,
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 50);
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query]);

  const exactMatch = options.some(
    (opt) => opt.label.trim().toLowerCase() === query.trim().toLowerCase(),
  );

  return (
    <div className={cn('relative w-full', className)}>
      <Input
        value={query}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => {
          onQueryChange(e.target.value);
          setOpen(true);
        }}
        className="h-11"
      />
      {open && (filtered.length > 0 || (allowCreate && query.trim())) && (
        <ul className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border bg-white py-1 shadow-lg">
          {filtered.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(opt);
                  setOpen(false);
                }}
                className={cn(
                  'w-full px-3 py-2 text-left text-sm hover:bg-gray-100',
                  String(opt.value) === String(value) &&
                    'bg-blue-50 font-semibold text-blue-700',
                )}
              >
                {opt.label}
              </button>
            </li>
          ))}
          {allowCreate && query.trim() && !exactMatch && (
            <li className="border-t px-3 py-2 text-xs text-gray-500">
              Akan dibuat sebagai anggota baru:{' '}
              <span className="font-semibold text-gray-800">{query.trim()}</span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
