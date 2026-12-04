import { useState } from 'react';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { ProviderTable, ProviderForm } from '../../components/admin';
import { useAdmin } from '../../context/AdminContext';

export default function ProvidersPage() {
  const toast = useToast();
const { providers: rows, upsertProvider, removeProvider } = useAdmin();
  const [editing, setEditing] = useState(null); // null | {} (thêm mới) | row (sửa)
  const [removing, setRemoving] = useState(null);
  const [saving, setSaving] = useState(false);
  const [removingBusy, setRemovingBusy] = useState(false);
  const getErrorMessage = (error, fallback) => {
    const message = error?.response?.data?.message;
    return Array.isArray(message) ? message.join(', ') : message || fallback;
  };
  const save = async (data) => {
    setSaving(true);
    try {
      await upsertProvider({
        id: data.id,
        name: data.name.trim(),
        address: data.address.trim(),
        phoneNumber: data.phoneNumber?.trim() || undefined,
        description: data.description?.trim() || undefined,
      });
      setEditing(null);
      toast('Đã lưu provider.');
    } catch (error) {
      toast(getErrorMessage(error, 'Không thể lưu provider.'));
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    setRemovingBusy(true);
    try {
      await removeProvider(removing.id);
      setRemoving(null);
      toast('Đã xoá provider.');
    } catch (error) {
      toast(getErrorMessage(error, 'Không thể xoá provider.'));
    } finally {
      setRemovingBusy(false);
    }
  };
  return (
    <>
      <div className="row sp"><h2>Quản lý provider</h2><Button onClick={() => setEditing({})}>Thêm mới</Button></div>
      <ProviderTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && <ProviderForm initial={editing} submitting={saving} onSubmit={save} onCancel={() => setEditing(null)} />}
      <ConfirmDialog open={!!removing} danger title="Xoá mục này?" message="Thao tác không thể hoàn tác." confirmText="Xoá"
        onConfirm={remove} onClose={() => !removingBusy && setRemoving(null)} />
    </>
  );
}
