import { useState } from 'react';
import {
  CategoryForm,
  CategoryTable,
  type CategoryFormValues,
} from '../../components/admin';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { useAdmin } from '../../context/AdminContext';
import type { Category } from '../../types';
import { toastOutcome } from '../../utils';

export default function CategoriesPage() {
  const toast = useToast();
  const { categories: rows, upsertCategory, removeCategory } = useAdmin();
  const [editing, setEditing] = useState<CategoryFormValues | null>(null);
  const [removing, setRemoving] = useState<Category | null>(null);

  const save = async (data: CategoryFormValues) => {
    const action = upsertCategory({
      id: data.id,
      name: data.name ?? '',
      slug: data.slug,
      description: data.description ?? undefined,
    });
    if (await toastOutcome(action, toast, 'Đã lưu.', 'Không thể lưu môn thể thao.')) {
      setEditing(null);
    }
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
          if (removing) void toastOutcome(removeCategory(removing.id), toast, 'Đã xoá.', 'Không thể xoá.');
          setRemoving(null);
        }}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
