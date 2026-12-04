import { useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import { RegisterForm, type RegisterFormValues } from '../../components/auth';
import { useToast } from '../../components/ui';
import { getApiErrorMessage } from '../../utils';

export default function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const submit = async ({ name, email, password, confirm }: RegisterFormValues): Promise<void> => {
    try {
      await authApi.register({
        fullName: name,
        email,
        password,
        confirmPassword: confirm,
      });
      toast('Đã tạo tài khoản. Hãy đăng nhập.');
      navigate('/login', { replace: true });
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, 'Đăng ký thất bại.'));
    }
  };

  return <RegisterForm onSubmit={submit} />;
}
