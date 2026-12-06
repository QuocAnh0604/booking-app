import { useState } from 'react';
import {
  UserForm,
  UserTable,
  type UserFormValues,
} from '../../components/admin';
import { useToast } from '../../components/ui';
import { useAdmin } from '../../context/AdminContext';
import type { PublicUser } from '../../types';
import { toastOutcome } from '../../utils';

export default function UsersPage() {
  const toast = useToast();
  const { users: rows, updateUser } = useAdmin();
  const [editing, setEditing] = useState<PublicUser | null>(null);

  return (
    <>
      <h2>Quản lý người dùng</h2>
      <UserTable rows={rows} onEdit={setEditing} />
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
    </>
  );
}
