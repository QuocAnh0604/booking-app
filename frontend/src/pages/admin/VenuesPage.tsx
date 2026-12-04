import { useState } from 'react';
import { VenueForm, VenueTable, type VenueFormValues } from '../../components/admin';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { useCatalog } from '../../context/CatalogContext';
import type { VenueView } from '../../types';

export default function VenuesPage() {
  const toast = useToast();
  const { venues: rows, upsertVenue, removeVenue } = useCatalog();
  const [editing, setEditing] = useState<VenueFormValues | null>(null);
  const [removing, setRemoving] = useState<VenueView | null>(null);

  const save = (data: VenueFormValues) => {
    void upsertVenue({
      id: data.id,
      name: data.name ?? '',
      address: data.address ?? '',
      providerId: data.providerId || rows[0]?.providerId || '',
      openTime: data.open || '06:00',
      closeTime: data.close || '22:00',
    });
    setEditing(null);
    toast('Đã lưu.');
  };

  return (
    <>
      <div className="row sp">
        <h2>Quản lý khu vực sân</h2>
        <Button onClick={() => setEditing({})}>Thêm mới</Button>
      </div>
      <VenueTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && (
        <VenueForm initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        danger
        title="Xoá mục này?"
        message="Thao tác không thể hoàn tác."
        confirmText="Xoá"
        onConfirm={() => {
          if (removing) void removeVenue(removing.id);
          setRemoving(null);
          toast('Đã xoá.');
        }}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
