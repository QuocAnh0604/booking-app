import { useState } from 'react';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { CategoryTable, CategoryForm } from '../../components/admin';
import { useMockData } from '../../context/MockDataContext';

export default function CategoriesPage() {
  const toast = useToast();
  const { categories: rows, upsertCategory, removeCategory } = useMockData();
  const [editing, setEditing] = useState(null); // null | {} (thêm mới) | row (sửa)
  const [removing, setRemoving] = useState(null);
  const save = (data) => {
    upsertCategory(data);
    setEditing(null);
    toast('Đã lưu.');
  };
  return (
    <>
      <div className="row sp"><h2>Quản lý môn thể thao</h2><Button onClick={() => setEditing({})}>Thêm mới</Button></div>
      <CategoryTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && <CategoryForm initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />}
      <ConfirmDialog open={!!removing} danger title="Xoá mục này?" message="Thao tác không thể hoàn tác." confirmText="Xoá"
        onConfirm={() => { removeCategory(removing.id); setRemoving(null); toast('Đã xoá.'); }} onClose={() => setRemoving(null)} />
    </>
  );
}
