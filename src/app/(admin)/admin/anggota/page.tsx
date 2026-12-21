'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useDetailAnggota } from '@/features/admin/detail-anggota/hooks/useDetailAnggota';
import { useKepengurusan } from '@/features/admin/kepengurusan/hooks/useKepengurusan';
import { KepengurusanTable } from '@/features/admin/KepengurusanTable';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { deleteDataFromAPI } from '@/lib/btw/api';
import { DetailAnggota } from '@/lib/btw/interfaces/btw';
import { HeaderSection } from '@/features/admin/HeaderSection';
import { detailAnggotaColumns } from '@/features/admin/detail-anggota/columns';
import { Loading } from '@/features/admin/Loading';
import { useCrudModal } from '@/features/admin/useCrudModal';

export default function AnggotaPage() {
  const { data, isLoading, setData } = useDetailAnggota();
  const { data: kepengurusanList } = useKepengurusan();
  const crud = useCrudModal<DetailAnggota>();
  const router = useRouter();
  const [selectedKepengurusan, setSelectedKepengurusan] = React.useState('');

  const filteredData = React.useMemo(() => {
    if (!selectedKepengurusan) return data;
    return data.filter(
      (d) => String(d.kepengurusan_id) === selectedKepengurusan,
    );
  }, [data, selectedKepengurusan]);

  const handleAdd = () => router.push('/admin/detail-anggota/add');
  const handleEdit = (item: DetailAnggota) =>
    router.push(`/admin/detail-anggota/edit/${item.id}`);

  const handleConfirmDelete = async () => {
    if (!crud.activeItem) return;
    try {
      await deleteDataFromAPI('detail_anggota', crud.activeItem.id!);
      setData(data.filter((d) => d.id !== crud.activeItem!.id));
    } catch (err) {
      console.error(err);
      alert('Gagal menghapus data');
    } finally {
      crud.close();
    }
  };

  return (
    <>
      <HeaderSection page="Anggota" title="Anggota" handleTambah={handleAdd} />

      {isLoading ? (
        <Loading />
      ) : (
        <KepengurusanTable
          data={filteredData}
          columns={detailAnggotaColumns({
            onEdit: handleEdit,
            onDelete: crud.openDelete,
          })}
          kepengurusanOptions={kepengurusanList.map((k) => ({
            value: String(k.id),
            label: `${k.tahun_kerja} — ${k.nama_kepengurusan}`,
          }))}
          kepengurusanFilter={selectedKepengurusan}
          onKepengurusanFilterChange={setSelectedKepengurusan}
        />
      )}

      <ConfirmModal
        open={crud.isDelete}
        onOpenChange={(v) => !v && crud.close()}
        description={`Yakin hapus anggota ${crud.activeItem?.anggota_nama ?? `ID ${crud.activeItem?.id}`}?`}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
