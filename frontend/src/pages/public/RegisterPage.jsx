import { useNavigate } from 'react-router-dom';
import { RegisterForm } from '../../components/auth';
import { useToast } from '../../components/ui';

export default function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();
  return <RegisterForm onSubmit={() => { toast('Đã tạo tài khoản. Hãy đăng nhập.'); navigate('/login'); }} />;
}
