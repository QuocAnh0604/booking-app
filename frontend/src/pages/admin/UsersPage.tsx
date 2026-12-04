import { useState } from 'react';
import {
  RoleScopeForm,
  UserTable,
  type RoleScopeFormValues,
} from '../../components/admin';
import { useToast } from '../../components/ui';
import { useAdmin } from '../../context/AdminContext';
import type { PublicUser } from '../../types';

export default function UsersPage() {
  const toast = useToast();
  const { users: rows, updateUser } = useAdmin();
  const [editing, setEditing] = useState<PublicUser | null>(null);

  return (
    <>
      <h2>Quản lý người dùng</h2>
      <UserTable rows={rows} onEdit={setEditing} />
      {editing && (
        <RoleScopeForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSubmit={(data: RoleScopeFormValues) => {
            void updateUser(data);
            setEditing(null);
            toast('Đã cập nhật quyền.');
          }}
        />
      )}
    </>
  );
}
