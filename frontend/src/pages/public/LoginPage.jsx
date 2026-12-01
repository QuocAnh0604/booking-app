import { useLocation, useNavigate } from 'react-router-dom';
import { LoginForm } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui';
import { demoAccounts, users } from '../../data/mock';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const loc = useLocation();
  // Demo: email chứa "admin" => ADMIN, chứa "staff" => STAFF. Thay bằng API thật.
  const submit = ({ email, password }) => {
    const user = login(email, password);
    if (!user) {
      toast('Email hoặc mật khẩu không đúng. Hãy dùng tài khoản demo bên dưới.');
      return;
    }
    navigate(loc.state?.from?.pathname || (user.role === 'CUSTOMER' ? '/home' : '/admin'), { replace: true });
  };
  return (
    <>
      <LoginForm onSubmit={submit} />
      <div className="auth-demo card">
        <b>Tài khoản demo</b>
        {demoAccounts.map((account) => {
          const profile = users.find((item) => item.id === account.userId);
          return <div key={account.email}><span>{profile?.role}</span> · {account.email} · <code>{account.password}</code></div>;
        })}
      </div>
    </>
  );
}
