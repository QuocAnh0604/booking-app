import { useLocation, useNavigate } from 'react-router-dom';
import { LoginForm } from '../../components/auth';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui';

function getApiErrorMessage(error, fallback) {
  const message = error?.response?.data?.message;
  return Array.isArray(message) ? message.join(', ') : (message || fallback);
}

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async ({ email, password }) => {
    try {
      const user = await login(email, password);
      const requestedPath = location.state?.from?.pathname;
      const isManagementUser = ['ADMIN', 'STAFF'].includes(user.role?.toUpperCase());
      const destination = isManagementUser
        ? (requestedPath?.startsWith('/admin') ? requestedPath : '/admin')
        : (requestedPath && !requestedPath.startsWith('/admin') ? requestedPath : '/home');

      navigate(destination, { replace: true });
    } catch (error) {
      toast(getApiErrorMessage(error, 'Đăng nhập thất bại.'));
    }
  };

  return <LoginForm onSubmit={submit} />;
}
