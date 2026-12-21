'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Upload } from 'lucide-react';
import { saveDataToAPI, fetchDataFromAPI } from '@/lib/btw/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DetailAnggota,
  CrudDivisi,
  CrudJabatan,
  CrudKepengurusan,
} from '@/lib/btw/interfaces/btw';
import { HeaderSection } from '@/features/admin/HeaderSection';
import { useUploadThing } from '@/lib/uploadthing';
import { Loading } from '@/features/admin/Loading';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditAnggotaPage({ params }: Props) {
  const router = useRouter();
  const { id } = React.use(params);

  const [form, setForm] = React.useState<Partial<DetailAnggota>>({});
  const [isLoading, setIsLoading] = React.useState(true);
  const [tempFoto, setTempFoto] = React.useState<string>('');
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState(0);

  const [kepengurusanList, setKepengurusanList] = React.useState<
    CrudKepengurusan[]
  >([]);
  const [divisiList, setDivisiList] = React.useState<CrudDivisi[]>([]);
  const [jabatanList, setJabatanList] = React.useState<CrudJabatan[]>([]);

  const { startUpload, isUploading } = useUploadThing('imageUploader', {
    onClientUploadComplete: (res) => {
      if (res && res[0]) setTempFoto(res[0].url);
      setSelectedFile(null);
      setUploadProgress(0);
    },
    onUploadProgress: (progress) => setUploadProgress(progress),
  });

  React.useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [detailData, kepengurusanData, divisiData, jabatanData] =
          await Promise.all([
            fetchDataFromAPI('detail'),
            fetchDataFromAPI('kepengurusan'),
            fetchDataFromAPI('divisi'),
            fetchDataFromAPI('jabatan'),
          ]);

        const currentItem = detailData.find(
          (d: DetailAnggota) => d.id === parseInt(id),
        );
        if (!currentItem) throw new Error('Detail anggota tidak ditemukan');

        setForm(currentItem);
        setTempFoto(currentItem.foto_anggota || '');
        setKepengurusanList(kepengurusanData);
        setDivisiList(divisiData);
        setJabatanList(jabatanData);
      } catch (err) {
        console.error(err);
        alert('Gagal memuat data');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleFile = (file: File) => {
    setSelectedFile(file);
    startUpload([file]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      await saveDataToAPI(
        'detail',
        {
          id_btw: form.kepengurusan_id,
          id_divisi: form.divisi_id,
          id_jabatan: form.jabatan_id,
          foto_anggota: tempFoto || null,
          nama_anggota: form.anggota_nama,
          linkedin: form.linkedin ?? null,
          instagram: form.instagram ?? null,
        },
        parseInt(id),
      );
      router.push('/admin/anggota');
    } catch (err) {
      console.error(err);
      alert('Gagal menyimpan data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <HeaderSection page="Edit Anggota" title="Edit Anggota" />

      <div className="grid min-h-[70vh] grid-cols-1 gap-6 rounded-xl border bg-white p-6 shadow-lg lg:grid-cols-2">
        <div className="col-span-full flex justify-start">
          <Button
            variant="ghost"
            size="lg"
            className="flex items-center space-x-2"
            onClick={() => router.back()}
          >
            ← <span>Kembali</span>
          </Button>
        </div>

        {isLoading ? (
          <div className="col-span-full">
            <Loading />
          </div>
        ) : (
          <>
            {/* Kiri: Nama + LinkedIn + IG + Foto */}
            <div className="flex flex-col space-y-5">
              <div>
                <Label
                  htmlFor="nama-anggota"
                  className="mb-1 block text-xs font-semibold text-gray-700 uppercase"
                >
                  Nama Lengkap
                </Label>
                <Input
                  id="nama-anggota"
                  value={form.anggota_nama ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, anggota_nama: e.target.value })
                  }
                />
              </div>

              <div>
                <Label
                  htmlFor="linkedin"
                  className="mb-1 block text-xs font-semibold text-gray-700 uppercase"
                >
                  LinkedIn
                </Label>
                <Input
                  id="linkedin"
                  placeholder="https://linkedin.com/in/..."
                  value={form.linkedin ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, linkedin: e.target.value })
                  }
                />
              </div>

              <div>
                <Label
                  htmlFor="instagram"
                  className="mb-1 block text-xs font-semibold text-gray-700 uppercase"
                >
                  Instagram
                </Label>
                <Input
                  id="instagram"
                  placeholder="https://instagram.com/..."
                  value={form.instagram ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, instagram: e.target.value })
                  }
                />
              </div>

              <div>
                <Label className="mb-1 block text-xs font-semibold text-gray-700 uppercase">
                  Upload Foto
                </Label>
                <div
                  className={`relative flex h-64 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed transition-all ${
                    isUploading
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-400 bg-gray-50'
                  }`}
                  onClick={() => document.getElementById('foto-input')?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                >
                  {tempFoto ? (
                    <Image
                      src={tempFoto}
                      alt="Preview Foto"
                      fill
                      style={{ objectFit: 'contain' }}
                      className="rounded-lg"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center text-gray-400">
                      <Upload className="mb-2 h-8 w-8" />
                      <p className="text-sm">
                        {isUploading
                          ? `Uploading... ${uploadProgress}%`
                          : 'Klik atau drag file ke sini'}
                      </p>
                    </div>
                  )}

                  <input
                    id="foto-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                </div>
                {selectedFile && (
                  <p className="mt-1 text-center text-sm text-gray-600">
                    {selectedFile.name}
                  </p>
                )}
              </div>
            </div>

            {/* Kanan: Dropdown + Submit */}
            <div className="flex flex-col justify-between space-y-6 lg:p-6">
              <div className="space-y-6">
                <div>
                  <Label className="mb-1 block text-xs font-semibold text-gray-700 uppercase">
                    Kepengurusan
                  </Label>
                  <select
                    value={form.kepengurusan_id ?? ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        kepengurusan_id: parseInt(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="">Pilih Kepengurusan</option>
                    {kepengurusanList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.tahun_kerja} — {k.nama_kepengurusan}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label className="mb-1 block text-xs font-semibold text-gray-700 uppercase">
                    Divisi
                  </Label>
                  <select
                    value={form.divisi_id ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, divisi_id: parseInt(e.target.value) })
                    }
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="">Pilih Divisi</option>
                    {divisiList.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nama_divisi}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label className="mb-1 block text-xs font-semibold text-gray-700 uppercase">
                    Jabatan
                  </Label>
                  <select
                    value={form.jabatan_id ?? ''}
                    onChange={(e) =>
                      setForm({ ...form, jabatan_id: parseInt(e.target.value) })
                    }
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="">Pilih Jabatan</option>
                    {jabatanList.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.nama_jabatan}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={isLoading || isUploading}
                className="h-12 w-full"
              >
                {isLoading || isUploading ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
