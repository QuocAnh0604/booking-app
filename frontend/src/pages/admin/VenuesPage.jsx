import { useState } from 'react';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { VenueTable, VenueForm } from '../../components/admin';
import { useMockData } from '../../context/MockDataContext';

export default function VenuesPage() {
  const toast = useToast();
  const { venues: rows, upsertVenue, removeVenue } = useMockData();
  const [editing, setEditing] = useState(null); // null | {} (thêm mới) | row (sửa)
  const [removing, setRemoving] = useState(null);
  const save = (data) => {
    upsertVenue(data);
    setEditing(null);
    toast('Đã lưu.');
  };
  return (
    <>
      <div className="row sp"><h2>Quản lý venue</h2><Button onClick={() => setEditing({})}>Thêm mới</Button></div>
      <VenueTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && <VenueForm initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />}
      <ConfirmDialog open={!!removing} danger title="Xoá mục này?" message="Thao tác không thể hoàn tác." confirmText="Xoá"
        onConfirm={() => { removeVenue(removing.id); setRemoving(null); toast('Đã xoá.'); }} onClose={() => setRemoving(null)} />
    </>
  );
}
