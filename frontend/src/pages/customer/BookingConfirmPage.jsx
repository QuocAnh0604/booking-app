import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookingSummary, HoldCountdown } from '../../components/booking';
import { Button, ErrorState, useToast } from '../../components/ui';
import { useBookings } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';

export default function BookingConfirmPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
const { holdBooking, submitHold } = useBookings();
  const { user } = useAuth();
  const [heldBookings, setHeldBookings] = useState([]);
  const [holding, setHolding] = useState(true);
  const errorMessage = (error) => {
    const message = error?.response?.data?.message;
    return Array.isArray(message) ? message.join(', ') : message || 'Không thể giữ chỗ. Vui lòng thử lại.';
  };
  const ranges = state?.ranges?.length ? state.ranges : state ? [{ from: state.from, to: state.to }] : [];
  useEffect(() => {
    if (!state) return undefined;
    let active = true;
    setHolding(true);
    Promise.all(ranges.map((range) => holdBooking({ ...state, ...range })))
      .then((bookings) => { if (active) setHeldBookings(bookings); })
      .catch((error) => {
        if (active) {
          toast(errorMessage(error));
          navigate(-1);
        }
      })
      .finally(() => { if (active) setHolding(false); });
    return () => { active = false; };
  }, [state]);
  if (!state) return <ErrorState text="Chưa có sân nào đang được giữ." onRetry={() => navigate('/home')} />;
  return (
    <div className="wrap" style={{ maxWidth: 560 }}>
      <h2>Xác nhận đặt sân</h2>
      <HoldCountdown seconds={600} onExpire={() => { toast('Hết thời gian giữ chỗ.'); navigate(-1); }} />
      <BookingSummary booking={state} />
      <div className="row" style={{ marginTop: 16 }}>
        <Button onClick={async () => {
          try {
            for (const booking of heldBookings) {
              await submitHold(booking.id);
            }
            toast('Đã gửi yêu cầu đặt sân. Chờ chủ sân duyệt.');
            navigate('/my-bookings');
          } catch (error) {
            toast(errorMessage(error));
          }
        }} disabled={holding || heldBookings.length !== ranges.length}>Xác nhận đặt sân</Button>
        <Button variant="ghost" onClick={() => navigate(-1)}>Bỏ giữ chỗ</Button>
      </div>
    </div>
  );
}
