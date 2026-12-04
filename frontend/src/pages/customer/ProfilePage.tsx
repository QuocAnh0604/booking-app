import { ChangePasswordForm, ProfileForm } from '../../components/auth';
import { useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  const toast = useToast();

  return (
    <div className="wrap grid">
      <ProfileForm user={user} onSave={() => toast('Đã lưu thay đổi.')} />
      <ChangePasswordForm onSubmit={() => toast('Đã đổi mật khẩu.')} />
    </div>
  );
}
