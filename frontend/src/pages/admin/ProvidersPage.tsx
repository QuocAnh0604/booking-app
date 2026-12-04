import { useState } from 'react';
import {
  ProviderForm,
  ProviderTable,
  type ProviderFormValues,
} from '../../components/admin';
import { Button, ConfirmDialog, useToast } from '../../components/ui';
import { useAdmin } from '../../context/AdminContext';
import type { Provider } from '../../types';
import { getApiErrorMessage } from '../../utils';

export default function ProvidersPage() {
  const toast = useToast();
  const { providers: rows, upsertProvider, removeProvider } = useAdmin();
  const [editing, setEditing] = useState<ProviderFormValues | null>(null);
  const [removing, setRemoving] = useState<Provider | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [removingBusy, setRemovingBusy] = useState<boolean>(false);

  const save = async (data: ProviderFormValues): Promise<void> => {
    setSaving(true);
    try {
      await upsertProvider({
        id: data.id,
        name: (data.name ?? '').trim(),
        address: (data.address ?? '').trim(),
        phoneNumber: data.phoneNumber?.trim() || undefined,
        description: data.description?.trim() || undefined,
      });
      setEditing(null);
      toast('Đã lưu provider.');
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, 'Không thể lưu provider.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (): Promise<void> => {
    if (!removing) return;
    setRemovingBusy(true);
    try {
      await removeProvider(removing.id);
      setRemoving(null);
      toast('Đã xoá provider.');
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, 'Không thể xoá provider.'));
    } finally {
      setRemovingBusy(false);
    }
  };

  return (
    <>
      <div className="row sp">
        <h2>Quản lý provider</h2>
        <Button onClick={() => setEditing({})}>Thêm mới</Button>
      </div>
      <ProviderTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && (
        <ProviderForm
          initial={editing}
          submitting={saving}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        danger
        title="Xoá mục này?"
        message="Thao tác không thể hoàn tác."
        confirmText="Xoá"
        onConfirm={() => {
          void remove();
        }}
        onClose={() => {
          if (!removingBusy) setRemoving(null);
        }}
      />
    </>
  );
}
