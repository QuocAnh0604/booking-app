import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { venuesApi } from '../../api/venues.api';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { CourtTable, CourtForm } from '../../components/admin';
import { useAdmin } from '../../context/AdminContext';
import { useCatalog } from '../../context/CatalogContext';

export default function CourtsPage() {
  const { id } = useParams(); // id của venue
  const [venueName, setVenueName] = useState('');
  const toast = useToast();
  const { courts: allCourts, upsertCourt, removeCourt } = useCatalog();
  const { categories } = useAdmin();

  useEffect(() => {
    let isCurrent = true;
    if (!id) return undefined;

    venuesApi.get(id)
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

  const rows = allCourts.filter((c) => String(c.venueId) === id);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const save = (data) => {
    upsertCourt({ ...data, venueId: id });
    setEditing(null);
    toast('Đã lưu.');
  };
  return (
    <>
      <div className="row sp"><h2>Quản lý sân - {venueName}</h2><Button onClick={() => setEditing({})}>Thêm sân</Button></div>
      <CourtTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && <CourtForm categories={categories} initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />}
      <ConfirmDialog open={!!removing} danger title="Xoá sân này?" message="Các booking liên quan có thể bị ảnh hưởng." confirmText="Xoá"
        onConfirm={() => { removeCourt(removing.id); setRemoving(null); toast('Đã xoá.'); }} onClose={() => setRemoving(null)} />
    </>
  );
}
