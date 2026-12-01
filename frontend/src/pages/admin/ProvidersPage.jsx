import { useState } from 'react';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { ProviderTable, ProviderForm } from '../../components/admin';
import { useMockData } from '../../context/MockDataContext';

export default function ProvidersPage() {
  const toast = useToast();
  const { providers: rows, upsertProvider, removeProvider } = useMockData();
  const [editing, setEditing] = useState(null); // null | {} (thêm mới) | row (sửa)
  const [removing, setRemoving] = useState(null);
  const save = (data) => {
    upsertProvider(data);
    setEditing(null);
    toast('Đã lưu.');
  };
  return (
    <>
      <div className="row sp"><h2>Quản lý provider</h2><Button onClick={() => setEditing({})}>Thêm mới</Button></div>
      <ProviderTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && <ProviderForm initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />}
      <ConfirmDialog open={!!removing} danger title="Xoá mục này?" message="Thao tác không thể hoàn tác." confirmText="Xoá"
        onConfirm={() => { removeProvider(removing.id); setRemoving(null); toast('Đã xoá.'); }} onClose={() => setRemoving(null)} />
    </>
  );
}
