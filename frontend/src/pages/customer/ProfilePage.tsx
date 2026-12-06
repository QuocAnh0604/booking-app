import { useEffect } from 'react';
import { authApi } from '../../api/auth.api';
import { usersApi } from '../../api/users.api';
import { ChangePasswordForm, ProfileForm, type ProfileFormValues } from '../../components/auth';
import { useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { toastOutcome } from '../../utils';

export default function ProfilePage() {
  const { user, setCurrentUser } = useAuth();
  const toast = useToast();

  // The stored user can predate fields such as phone; read the current profile from the API.
  useEffect(() => {
    authApi
      .me()
      .then(setCurrentUser)
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (values: ProfileFormValues): Promise<void> => {
    if (!user) return;
    const action = usersApi
      .update(user.id, {
        fullName: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
      })
      .then(setCurrentUser);
    await toastOutcome(action, toast, 'Đã lưu thay đổi.', 'Không thể lưu thông tin.');
  };

  return (
    <div className="wrap grid">
      {/* Remount when the profile loads so the form starts from the latest values. */}
      <ProfileForm key={user?.updatedAt ?? 'guest'} user={user} onSave={save} />
      <ChangePasswordForm onSubmit={() => toast('Đã đổi mật khẩu.')} />
    </div>
  );
}
