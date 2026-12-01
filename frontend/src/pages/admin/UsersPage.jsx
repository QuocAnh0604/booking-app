import { useState } from 'react';
import { UserTable, RoleScopeForm } from '../../components/admin';
import { useToast } from '../../components/ui';
import { useMockData } from '../../context/MockDataContext';

export default function UsersPage() {
  const toast = useToast();
  const { users: rows, updateUser } = useMockData();
  const [editing, setEditing] = useState(null);
  return (
    <>
      <h2>Quản lý người dùng</h2>
      <UserTable rows={rows} onEdit={setEditing} />
      {editing && <RoleScopeForm initial={editing} onCancel={() => setEditing(null)}
        onSubmit={(d) => { updateUser(d); setEditing(null); toast('Đã cập nhật quyền.'); }} />}
    </>
  );
}
