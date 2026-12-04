import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { venuesApi } from '../../api/venues.api';
import { CourtForm, CourtTable, type CourtFormValues } from '../../components/admin';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { useAdmin } from '../../context/AdminContext';
import { useCatalog } from '../../context/CatalogContext';
import type { CourtView } from '../../types';

export default function CourtsPage() {
  const { id } = useParams<{ id: string }>();
  const [venueName, setVenueName] = useState<string>('');
  const toast = useToast();
  const { courts: allCourts, upsertCourt, removeCourt } = useCatalog();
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

  const save = (data: CourtFormValues) => {
    if (!id) return;
    void upsertCourt({
      id: data.id,
      name: data.name ?? '',
      categoryId: data.categoryId ?? '',
      venueId: id,
    });
    setEditing(null);
    toast('Đã lưu.');
  };

  return (
    <>
      <div className="row sp">
        <h2>Quản lý sân - {venueName}</h2>
        <Button onClick={() => setEditing({})}>Thêm sân</Button>
      </div>
      <CourtTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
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
        message="Các booking liên quan có thể bị ảnh hưởng."
        confirmText="Xoá"
        onConfirm={() => {
          if (removing) void removeCourt(removing.id);
          setRemoving(null);
          toast('Đã xoá.');
        }}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
