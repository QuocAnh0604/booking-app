import { useState } from 'react';
import {
  UserForm,
  UserTable,
  type UserFormValues,
} from '../../components/admin';
import { ConfirmDialog, useToast } from '../../components/ui';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import type { PublicUser } from '../../types';
import { toastOutcome } from '../../utils';

export default function UsersPage() {
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const { users: rows, updateUser, removeUser } = useAdmin();
  const [editing, setEditing] = useState<PublicUser | null>(null);
  const [removing, setRemoving] = useState<PublicUser | null>(null);

  return (
    <>
      <h2>Quản lý người dùng</h2>
      <UserTable rows={rows} onEdit={setEditing} onDelete={setRemoving} />
      {editing && (
        <UserForm
          key={editing.id}
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={async (data: UserFormValues) => {
            // The form carries the whole user row; send only the fields the API accepts.
            const action = updateUser({
              id: data.id,
              fullName: data.fullName?.trim(),
              email: data.email?.trim(),
              phone: data.phone?.trim(),
              role: data.role,
            });
            if (await toastOutcome(action, toast, 'Đã cập nhật người dùng.', 'Không thể cập nhật người dùng.')) {
              setEditing(null);
            }
          }}
        />
      )}
      <ConfirmDialog
        open={Boolean(removing)}
        danger
        title="Xóa người dùng?"
        message={`Tài khoản ${removing?.email ?? ''} sẽ bị xóa vĩnh viễn. Nếu tài khoản đã có booking, hệ thống sẽ từ chối thao tác này.`}
        confirmText="Xóa người dùng"
        onConfirm={() => {
          if (!removing) return;
          if (removing.id === currentUser?.id) {
            toast('Không thể tự xóa tài khoản đang đăng nhập.');
            setRemoving(null);
            return;
          }
          const userId = removing.id;
          setRemoving(null);
          void toastOutcome(
            removeUser(userId),
            toast,
            'Đã xóa người dùng.',
            'Không thể xóa người dùng.',
          );
        }}
        onClose={() => setRemoving(null)}
      />
    </>
  );
}
