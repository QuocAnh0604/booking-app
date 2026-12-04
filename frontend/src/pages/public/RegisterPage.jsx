import { useNavigate } from 'react-router-dom';
import { RegisterForm } from '../../components/auth';
import { useToast } from '../../components/ui';
import { authApi } from '../../api/auth.api';

function getApiErrorMessage(error, fallback) {
  const message = error?.response?.data?.message;
  return Array.isArray(message) ? message.join(', ') : (message || fallback);
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const submit = async ({ name, email, password, confirm }) => {
    try {
      await authApi.register({
        fullName: name,
        email,
        password,
        confirmPassword: confirm,
      });
      toast('Đã tạo tài khoản. Hãy đăng nhập.');
      navigate('/login', { replace: true });
    } catch (error) {
      toast(getApiErrorMessage(error, 'Đăng ký thất bại.'));
    }
  };

  return <RegisterForm onSubmit={submit} />;
}
