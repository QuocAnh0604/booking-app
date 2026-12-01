import { useLocation, useNavigate } from 'react-router-dom';
import { BookingSummary, HoldCountdown } from '../../components/booking';
import { Button, ErrorState, useToast } from '../../components/ui';
import { useMockData } from '../../context/MockDataContext';
import { useAuth } from '../../context/AuthContext';

export default function BookingConfirmPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { createBooking } = useMockData();
  const { user } = useAuth();
  if (!state) return <ErrorState text="Chưa có sân nào đang được giữ." onRetry={() => navigate('/home')} />;
  return (
    <div className="wrap" style={{ maxWidth: 560 }}>
      <h2>Xác nhận đặt sân</h2>
      <HoldCountdown seconds={600} onExpire={() => { toast('Hết thời gian giữ chỗ.'); navigate(-1); }} />
      <BookingSummary booking={state} />
      <div className="row" style={{ marginTop: 16 }}>
        <Button onClick={() => { createBooking({ ...state, customer: { name: user?.name || 'Khách demo', email: user?.email || 'customer@demo.local' } }); toast('Đã gửi yêu cầu đặt sân. Chờ chủ sân duyệt.'); navigate('/my-bookings'); }}>Xác nhận đặt sân</Button>
        <Button variant="ghost" onClick={() => navigate(-1)}>Bỏ giữ chỗ</Button>
      </div>
    </div>
  );
}
