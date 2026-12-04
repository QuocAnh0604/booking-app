import { useState } from 'react';
import {
  CategoryForm,
  CategoryTable,
  type CategoryFormValues,
} from '../../components/admin';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { useAdmin } from '../../context/AdminContext';
import type { Category } from '../../types';

export default function CategoriesPage() {
  const toast = useToast();
  const { categories: rows, upsertCategory, removeCategory } = useAdmin();
  const [editing, setEditing] = useState<CategoryFormValues | null>(null);
  const [removing, setRemoving] = useState<Category | null>(null);

  const save = (data: CategoryFormValues) => {
    void upsertCategory({
      id: data.id,
      name: data.name ?? '',
      slug: data.slug,
      description: data.description ?? undefined,
    });
    setEditing(null);
    toast('Đã lưu.');
  };

  return (
    <>
      <div className="row sp">
        <h2>Quản lý môn thể thao</h2>
        <Button onClick={() => setEditing({})}>Thêm mới</Button>
      </div>
      <CategoryTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && (
        <CategoryForm initial={editing} onSubmit={save} onCancel={() => setEditing(null)} />
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        danger
        title="Xoá mục này?"
        message="Thao tác không thể hoàn tác."
        confirmText="Xoá"
        onConfirm={() => {
          if (removing) void removeCategory(removing.id);
          setRemoving(null);
          toast('Đã xoá.');
        }}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
