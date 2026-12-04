import { useLocation, useNavigate } from 'react-router-dom';
import { LoginForm, type LoginFormValues } from '../../components/auth';
import { useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage, isManagementRole } from '../../utils';

interface LocationState {
  readonly from?: {
    readonly pathname?: string;
  };
}

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async ({ email, password }: LoginFormValues): Promise<void> => {
    try {
      const user = await login(email, password);
      const requestedPath = (location.state as LocationState | null)?.from?.pathname;
      const isManagementUser = isManagementRole(user.role);
      const destination = isManagementUser
        ? requestedPath?.startsWith('/admin')
          ? requestedPath
          : '/admin'
        : requestedPath && !requestedPath.startsWith('/admin')
          ? requestedPath
          : '/home';

      navigate(destination, { replace: true });
    } catch (error: unknown) {
      toast(getApiErrorMessage(error, 'Đăng nhập thất bại.'));
    }
  };

  return <LoginForm onSubmit={submit} />;
}
