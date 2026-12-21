'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Upload } from 'lucide-react';
import { saveDataToAPI, fetchDataFromAPI } from '@/lib/btw/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SearchableSelect } from '@/components/ui/searchable-select';
import {
  DetailAnggota,
  CrudAnggota,
  CrudDivisi,
  CrudJabatan,
  CrudKepengurusan,
} from '@/lib/btw/interfaces/btw';
import { HeaderSection } from '@/features/admin/HeaderSection';
import { useUploadThing } from '@/lib/uploadthing';
import { Loading } from '@/features/admin/Loading';

export default function AddAnggotaPage() {
  const router = useRouter();

  const [form, setForm] = React.useState<Partial<DetailAnggota>>({});
  const [nameQuery, setNameQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [tempFoto, setTempFoto] = React.useState<string>('');
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState(0);

  const [anggotaList, setAnggotaList] = React.useState<CrudAnggota[]>([]);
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
        const [anggotaData, kepengurusanData, divisiData, jabatanData] =
          await Promise.all([
            fetchDataFromAPI('anggota'),
            fetchDataFromAPI('kepengurusan'),
            fetchDataFromAPI('divisi'),
            fetchDataFromAPI('jabatan'),
          ]);

        setAnggotaList(anggotaData);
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
  }, []);

  const filteredDivisi = React.useMemo(() => {
    if (!form.kepengurusan_id) return divisiList;
    const scoped = divisiList.filter(
      (d) => !d.id_btw || d.id_btw === form.kepengurusan_id,
    );
    return scoped.length > 0 ? scoped : divisiList;
  }, [divisiList, form.kepengurusan_id]);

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
    if (
      (!form.anggota_id && !nameQuery.trim()) ||
      !form.kepengurusan_id ||
      !form.divisi_id ||
      !form.jabatan_id
    ) {
      alert('Harap lengkapi nama, kepengurusan, divisi, dan jabatan!');
      return;
    }

    setIsLoading(true);
    try {
      await saveDataToAPI('detail_anggota', {
        ...form,
        nama_anggota: nameQuery.trim(),
        foto_anggota: tempFoto || null,
      });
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
      <HeaderSection page="Tambah Anggota" title="Tambah Anggota" />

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
          <div className="col-span-full flex h-full items-center justify-center">
            <Loading />
          </div>
        ) : (
          <>
            {/* Kiri: Searchable anggota + LinkedIn + IG + Foto */}
            <div className="flex flex-col space-y-5">
              <div>
                <Label className="mb-1 block text-xs font-semibold text-gray-700 uppercase">
                  Nama Anggota (Cari atau ketik nama baru)
                </Label>
                <SearchableSelect
                  allowCreate
                  options={anggotaList.map((a) => ({
                    value: a.id,
                    label: a.nama_anggota,
                  }))}
                  value={form.anggota_id}
                  query={nameQuery}
                  placeholder="Ketik nama anggota..."
                  onQueryChange={(val) => {
                    setNameQuery(val);
                    setForm((prev) => ({
                      ...prev,
                      anggota_id: undefined,
                      anggota_nama: val,
                    }));
                  }}
                  onSelect={(opt) => {
                    const selected = anggotaList.find(
                      (a) => a.id === Number(opt.value),
                    );
                    if (selected) {
                      setNameQuery(selected.nama_anggota);
                      setForm((prev) => ({
                        ...prev,
                        anggota_id: selected.id,
                        anggota_nama: selected.nama_anggota,
                        linkedin: selected.linkedin ?? '',
                        instagram: selected.instagram ?? '',
                      }));
                    }
                  }}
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

            {/* Kanan: Kepengurusan, Divisi, Jabatan + Submit */}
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
                        kepengurusan_id: e.target.value
                          ? parseInt(e.target.value)
                          : undefined,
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
                      setForm({
                        ...form,
                        divisi_id: e.target.value
                          ? parseInt(e.target.value)
                          : undefined,
                      })
                    }
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="">Pilih Divisi</option>
                    {filteredDivisi.map((d) => (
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
                      setForm({
                        ...form,
                        jabatan_id: e.target.value
                          ? parseInt(e.target.value)
                          : undefined,
                      })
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
                disabled={
                  isLoading ||
                  isUploading ||
                  (!form.anggota_id && !nameQuery.trim())
                }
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
