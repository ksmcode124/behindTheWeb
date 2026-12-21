import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { CrudDivisi } from '@/lib/btw/interfaces/btw';
import { ColumnDef } from '@tanstack/react-table';
import { Edit, Trash2 } from 'lucide-react';

interface ColumnActions {
  onEdit: (row: CrudDivisi) => void;
  onDelete: (row: CrudDivisi) => void;
}

export function divisiColumns(actions: ColumnActions): ColumnDef<CrudDivisi>[] {
  return [
    {
      accessorKey: 'id',
      header: 'ID',
    },
    {
      id: 'foto_divisi',
      header: 'Foto',
      enableSorting: false,
      cell: ({ row }) => {
        const src = row.original.foto_divisi;
        return src ? (
          <div className="relative h-14 w-24 overflow-hidden rounded border">
            <Image
              src={src}
              alt={row.original.nama_divisi}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <span className="text-xs text-gray-400">Belum ada</span>
        );
      },
    },
    {
      accessorKey: 'nama_divisi',
      header: 'Nama Divisi',
    },
    {
      accessorKey: 'kepengurusan_nama',
      header: 'Kepengurusan',
      cell: ({ row }) => {
        const { tahun_kerja, kepengurusan_nama } = row.original;
        if (!kepengurusan_nama && !tahun_kerja) {
          return <span className="text-xs text-gray-400">-</span>;
        }
        return (
          <span>
            {tahun_kerja ? `${tahun_kerja} — ` : ''}
            {kepengurusan_nama ?? ''}
          </span>
        );
      },
    },
    {
      accessorKey: 'deskripsi',
      header: 'Deskripsi',
      cell: ({ row }) => (
        <span className="line-clamp-2 max-w-[200px] text-sm text-gray-600">
          {row.original.deskripsi || '-'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Aksi',
      size: 30,
      enableResizing: false,
      enableSorting: false,
      cell: ({ row }) => {
        const data = row.original;

        return (
          <div className="flex justify-center gap-2">
            <Button
              variant="ghost"
              className="h-11 w-11 p-0 transition-all hover:scale-110 hover:bg-blue-500/10"
              onClick={() => actions.onEdit(data)}
            >
              <Edit className="h-6 w-6 text-blue-600" />
            </Button>

            <Button
              variant="ghost"
              className="h-11 w-11 p-0 transition-all hover:scale-110 hover:bg-red-500/10"
              onClick={() => actions.onDelete(data)}
            >
              <Trash2 className="h-6 w-6 text-red-600" />
            </Button>
          </div>
        );
      },
    },
  ];
}
