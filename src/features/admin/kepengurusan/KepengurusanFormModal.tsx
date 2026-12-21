import { BaseModal } from '@/components/ui/base-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUploadThing } from '@/lib/uploadthing';
import { CrudKepengurusan } from '@/lib/btw/interfaces/btw';
import { Upload } from 'lucide-react';
import Image from 'next/image';
import * as React from 'react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: CrudKepengurusan | null;
  onSubmit: (data: {
    tahun_kerja: string;
    nama_kepengurusan: string;
    visi: string | null;
    misi: string | null;
    foto_bersama: string | null;
  }) => void;
  loading?: boolean;
}

export function KepengurusanFormModal(props: Props) {
  // Mount inner form only when open so useUploadThing does not hit /api/uploadthing on page load
  if (!props.open) return null;
  return <KepengurusanFormModalInner {...props} />;
}

function KepengurusanFormModalInner({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  loading,
}: Props) {
  const [tahun, setTahun] = React.useState(initialData?.tahun_kerja ?? '');
  const [nama, setNama] = React.useState(initialData?.nama_kepengurusan ?? '');
  const [visi, setVisi] = React.useState(initialData?.visi ?? '');
  const [misi, setMisi] = React.useState(initialData?.misi ?? '');
  const [fotoBersama, setFotoBersama] = React.useState(
    initialData?.foto_bersama ?? '',
  );
  const [uploadProgress, setUploadProgress] = React.useState(0);

  const { startUpload, isUploading } = useUploadThing('imageUploader', {
    onClientUploadComplete: (res) => {
      if (res && res[0]) setFotoBersama(res[0].url);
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
      tahun_kerja: tahun,
      nama_kepengurusan: nama,
      visi: visi.trim() || null,
      misi: misi.trim() || null,
      foto_bersama: fotoBersama || null,
    });
  };

  return (
    <BaseModal
      open={open}
      onOpenChange={onOpenChange}
      title={initialData ? 'Edit Kepengurusan' : 'Tambah Kepengurusan'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!tahun || !nama || loading || isUploading}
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
            <Label htmlFor="tahun-kerja">Tahun Kerja</Label>
            <Input
              id="tahun-kerja"
              placeholder="Contoh: 2025"
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="nama-kepengurusan">Nama Kepengurusan</Label>
            <Input
              id="nama-kepengurusan"
              placeholder="Nama Kepengurusan"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="visi">Visi</Label>
            <textarea
              id="visi"
              rows={3}
              placeholder="Visi kabinet..."
              value={visi}
              onChange={(e) => setVisi(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="misi">Misi</Label>
            <textarea
              id="misi"
              rows={4}
              placeholder="Misi kabinet..."
              value={misi}
              onChange={(e) => setMisi(e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col space-y-2">
          <Label>Foto Bersama</Label>
          <div
            className={`relative flex min-h-64 flex-1 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed transition-colors ${
              isUploading
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 bg-gray-50 hover:border-gray-400'
            }`}
            onClick={() =>
              document.getElementById('foto-bersama-input')?.click()
            }
          >
            {fotoBersama ? (
              <Image
                src={fotoBersama}
                alt="Foto Bersama"
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex flex-col items-center p-4 text-center text-gray-400">
                <Upload className="mb-2 h-8 w-8" />
                <span className="text-sm">
                  {isUploading
                    ? `Uploading... ${uploadProgress}%`
                    : 'Klik untuk upload foto bersama'}
                </span>
              </div>
            )}
            <input
              id="foto-bersama-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
              disabled={isUploading}
            />
          </div>
          {fotoBersama && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="self-end text-red-600 hover:text-red-700"
              onClick={() => setFotoBersama('')}
            >
              Hapus Foto
            </Button>
          )}
        </div>
      </div>
    </BaseModal>
  );
}
