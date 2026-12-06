import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { venuesApi } from '../../api/venues.api';
import { CourtForm, CourtTable, type CourtFormValues } from '../../components/admin';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { useAdmin } from '../../context/AdminContext';
import { useCatalog } from '../../context/CatalogContext';
import type { CourtView } from '../../types';
import { toastOutcome } from '../../utils';

export default function CourtsPage() {
  const { id } = useParams<{ id: string }>();
  const [venueName, setVenueName] = useState<string>('');
  const toast = useToast();
  const { allCourts, upsertCourt, removeCourt, setCourtActive } = useCatalog();

  const toggle = (court: CourtView) =>
    void toastOutcome(
      setCourtActive(court.id, !court.active),
      toast,
      court.active ? 'Đã ẩn sân.' : 'Đã hiện sân.',
      'Không thể đổi trạng thái.',
    );
  const { categories } = useAdmin();

  useEffect(() => {
    let isCurrent = true;
    if (!id) return undefined;

    venuesApi
      .get(id)
      .then((venue) => {
        if (isCurrent) setVenueName(venue.name);
      })
      .catch(() => {
        if (isCurrent) setVenueName('');
      });

    return () => {
      isCurrent = false;
    };
  }, [id]);

  const rows = allCourts.filter((court) => String(court.venueId) === id);
  const [editing, setEditing] = useState<CourtFormValues | null>(null);
  const [removing, setRemoving] = useState<CourtView | null>(null);

  const save = async (data: CourtFormValues) => {
    if (!id) return;
    const action = upsertCourt({
      id: data.id,
      name: data.name ?? '',
      categoryId: data.categoryId ?? '',
      venueId: id,
    });
    if (await toastOutcome(action, toast, 'Đã lưu.', 'Không thể lưu sân.')) {
      setEditing(null);
    }
  };

  return (
    <>
      <div className="row sp">
        <h2>Quản lý sân - {venueName}</h2>
        <Button onClick={() => setEditing({})}>Thêm sân</Button>
      </div>
      <CourtTable rows={rows} onEdit={setEditing} onDelete={setRemoving} onToggle={toggle} />
      {editing && (
        <CourtForm
          categories={categories}
          initial={editing}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        danger
        title="Xoá sân này?"
        message="Sân đã có booking không thể xoá; hãy dùng nút Ẩn."
        confirmText="Xoá"
        onConfirm={() => {
          if (removing) void toastOutcome(removeCourt(removing.id), toast, 'Đã xoá.', 'Không thể xoá.');
          setRemoving(null);
        }}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
