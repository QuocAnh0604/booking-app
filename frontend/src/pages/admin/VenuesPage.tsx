import { useState } from 'react';
import { VenueForm, VenueTable, type VenueFormValues } from '../../components/admin';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { useCatalog } from '../../context/CatalogContext';
import { useAdmin } from '../../context/AdminContext';
import type { VenueView } from '../../types';
import { toastOutcome } from '../../utils';

export default function VenuesPage() {
  const toast = useToast();
  const { allVenues: rows, upsertVenue, removeVenue, setVenueActive } = useCatalog();
  const { providers } = useAdmin();

  const toggle = (venue: VenueView) => {
    const show = venue.status === 'INACTIVE';
    void toastOutcome(
      setVenueActive(venue.id, show),
      toast,
      show ? 'Đã hiện khu vực sân.' : 'Đã ẩn khu vực sân cùng các sân trực thuộc.',
      'Không thể đổi trạng thái.',
    );
  };
  const [editing, setEditing] = useState<VenueFormValues | null>(null);
  const [removing, setRemoving] = useState<VenueView | null>(null);

  const save = async (data: VenueFormValues) => {
    const action = upsertVenue({
      id: data.id,
      name: data.name ?? '',
      address: data.address ?? '',
      providerId: data.providerId || '',
      openTime: data.open || '06:00',
      closeTime: data.close || '22:00',
      imageUrl: data.imageUrl ?? '',
    });
    if (await toastOutcome(action, toast, 'Đã lưu.', 'Không thể lưu khu vực sân.')) {
      setEditing(null);
    }
  };

  return (
    <>
      <div className="row sp">
        <h2>Quản lý khu vực sân</h2>
        <Button onClick={() => setEditing({ open: '06:00', close: '22:00' })}>Thêm mới</Button>
      </div>
      <VenueTable
        rows={rows}
        // VenueView.open is a display range ("06:00:00–22:00:00"); the form needs HH:mm per field.
        onEdit={(venue: VenueView) =>
          setEditing({
            id: venue.id,
            providerId: venue.providerId,
            name: venue.name,
            address: venue.address,
            open: venue.openTime.slice(0, 5),
            close: venue.closeTime.slice(0, 5),
            imageUrl: venue.imageUrl ?? '',
          })
        }
        onDelete={setRemoving}
        onToggle={toggle}
      />
      {editing && (
        <VenueForm
          providers={providers}
          initial={editing}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        danger
        title="Xoá mục này?"
        message="Khu vực còn sân không thể xoá; hãy dùng nút Ẩn."
        confirmText="Xoá"
        onConfirm={() => {
          if (removing) void toastOutcome(removeVenue(removing.id), toast, 'Đã xoá.', 'Không thể xoá.');
          setRemoving(null);
        }}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
