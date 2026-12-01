import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { CourtTable, CourtForm } from '../../components/admin';
import { useMockData } from '../../context/MockDataContext';

export default function CourtsPage() {
  const { id } = useParams(); // id của venue
  const toast = useToast();
  const { courts: allCourts, upsertCourt, removeCourt } = useMockData();
  const rows = allCourts.filter((c) => c.venueId === +id);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const save = (data) => {
    upsertCourt({ ...data, venueId: +id });
    setEditing(null);
    toast('Đã lưu.');
  };
  return (
    <>
      <div className="row sp"><h2>Sân của venue #{id}</h2><Button onClick={() => setEditing({})}>Thêm sân</Button></div>
      <CourtTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && <CourtForm initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />}
      <ConfirmDialog open={!!removing} danger title="Xoá sân này?" message="Các booking liên quan có thể bị ảnh hưởng." confirmText="Xoá"
        onConfirm={() => { removeCourt(removing.id); setRemoving(null); toast('Đã xoá.'); }} onClose={() => setRemoving(null)} />
    </>
  );
}
