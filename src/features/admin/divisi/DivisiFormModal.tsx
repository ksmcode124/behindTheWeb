'use client';

import * as React from 'react';
import Image from 'next/image';
import { Upload } from 'lucide-react';
import { BaseModal } from '@/components/ui/base-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUploadThing } from '@/lib/uploadthing';
import { CrudDivisi, CrudKepengurusan } from '@/lib/btw/interfaces/btw';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: CrudDivisi | null;
  kepengurusanList: CrudKepengurusan[];
  onSubmit: (data: {
    nama_divisi: string;
    deskripsi: string;
    foto_divisi: string | null;
    id_btw: number | null;
  }) => void;
  loading?: boolean;
}

export function DivisiFormModal(props: Props) {
  // Mount inner form only when open so useUploadThing does not hit /api/uploadthing on page load
  if (!props.open) return null;
  return <DivisiFormModalInner {...props} />;
}

function DivisiFormModalInner({
  open,
  onOpenChange,
  initialData,
  kepengurusanList,
  onSubmit,
  loading,
}: Props) {
  const [nama, setNama] = React.useState(initialData?.nama_divisi ?? '');
  const [deskripsi, setDeskripsi] = React.useState(
    initialData?.deskripsi ?? '',
  );
  const [fotoDivisi, setFotoDivisi] = React.useState(
    initialData?.foto_divisi ?? '',
  );
  const [idBtw, setIdBtw] = React.useState<string>(
    initialData?.id_btw ? String(initialData.id_btw) : '',
  );
  const [uploadProgress, setUploadProgress] = React.useState(0);

  const { startUpload, isUploading } = useUploadThing('imageUploader', {
    onClientUploadComplete: (res) => {
      if (res && res[0]) setFotoDivisi(res[0].url);
      setUploadProgress(0);
    },
    onUploadProgress: (progress) => setUploadProgress(progress),
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      startUpload([e.target.files[0]]);
    }
  };

  const handleSubmit = () => {
    onSubmit({
      nama_divisi: nama,
      deskripsi,
      foto_divisi: fotoDivisi || null,
      id_btw: idBtw ? parseInt(idBtw) : null,
    });
  };

  return (
    <BaseModal
      open={open}
      onOpenChange={onOpenChange}
      title={initialData ? 'Edit Divisi' : 'Tambah Divisi'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!nama || loading || isUploading}
          >
            {isUploading
              ? `Uploading... ${uploadProgress}%`
              : loading
                ? 'Menyimpan...'
                : initialData
                  ? 'Simpan'
                  : 'Tambah'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="nama-divisi">Nama Divisi</Label>
            <Input
              id="nama-divisi"
              placeholder="Nama Divisi"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="kepengurusan-divisi">
              Kepengurusan (Tahun Kerja)
            </Label>
            <select
              id="kepengurusan-divisi"
              value={idBtw}
              onChange={(e) => setIdBtw(e.target.value)}
              className="h-10 w-full rounded-md border px-3 text-sm"
            >
              <option value="">-- Pilih Kepengurusan --</option>
              {kepengurusanList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.tahun_kerja} — {k.nama_kepengurusan}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="deskripsi-divisi">Deskripsi</Label>
            <textarea
              id="deskripsi-divisi"
              rows={4}
              placeholder="Deskripsi divisi..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col space-y-2">
          <Label>Foto Divisi (Galeri)</Label>
          <div
            className={`relative flex min-h-52 flex-1 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed transition-colors ${
              isUploading
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 bg-gray-50 hover:border-gray-400'
            }`}
            onClick={() => document.getElementById('foto-divisi-input')?.click()}
          >
            {fotoDivisi ? (
              <Image
                src={fotoDivisi}
                alt="Foto Divisi"
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex flex-col items-center p-4 text-center text-gray-400">
                <Upload className="mb-2 h-8 w-8" />
                <span className="text-sm">
                  {isUploading
                    ? `Uploading... ${uploadProgress}%`
                    : 'Klik untuk upload foto divisi'}
                </span>
              </div>
            )}
            <input
              id="foto-divisi-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
              disabled={isUploading}
            />
          </div>
          {fotoDivisi && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="self-end text-red-600 hover:text-red-700"
              onClick={() => setFotoDivisi('')}
            >
              Hapus Foto
            </Button>
          )}
        </div>
      </div>
    </BaseModal>
  );
}
