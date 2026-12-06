import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookingSummary, HoldCountdown } from '../../components/booking';
import { Button, ErrorState, useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import type { BookingConfirmState, BookingRange, BookingView } from '../../types';
import { getApiErrorMessage } from '../../utils';

export default function BookingConfirmPage() {
  const location = useLocation();
  const state = location.state as BookingConfirmState | null;
  const navigate = useNavigate();
  const toast = useToast();
  const { holdBooking, submitHold } = useBookings();
  const { user } = useAuth();
  const [heldBookings, setHeldBookings] = useState<BookingView[]>([]);
  const [holding, setHolding] = useState<boolean>(true);

  const ranges: readonly BookingRange[] = state?.ranges?.length
    ? state.ranges
    : state
      ? [{ from: state.from, to: state.to }]
      : [];

  useEffect(() => {
    if (!state) return undefined;
    let active = true;
    const holdRanges: readonly BookingRange[] = state.ranges?.length
      ? state.ranges
      : [{ from: state.from, to: state.to }];
    Promise.all(holdRanges.map((range) => holdBooking({ ...state, ...range })))
      .then((bookings) => {
        if (active) setHeldBookings(bookings);
      })
      .catch((error: unknown) => {
        if (active) {
          toast(getApiErrorMessage(error, 'Không thể giữ chỗ. Vui lòng thử lại.'));
          navigate(-1);
        }
      })
      .finally(() => {
        if (active) setHolding(false);
      });
    return () => {
      active = false;
    };
    // Chỉ giữ chỗ một lần theo state điều hướng để tránh lặp vô hạn khi bookings cập nhật
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (!state) {
    return (
      <ErrorState text="Chưa có sân nào đang được giữ." onRetry={() => navigate('/home')} />
    );
  }

  return (
    <div className="wrap" style={{ maxWidth: 560 }}>
      <h2>Xác nhận đặt sân</h2>
      <HoldCountdown
        seconds={600}
        onExpire={() => {
          toast('Hết thời gian giữ chỗ.');
          navigate(-1);
        }}
      />
      <BookingSummary booking={{ ...state, user: user ?? undefined }} />
      <div className="row" style={{ marginTop: 16 }}>
        <Button
          onClick={async () => {
            try {
              for (const booking of heldBookings) {
                await submitHold(booking.id);
              }
              toast('Đã gửi yêu cầu đặt sân. Chờ chủ sân duyệt.');
              navigate('/my-bookings');
            } catch (error: unknown) {
              toast(getApiErrorMessage(error, 'Không thể giữ chỗ. Vui lòng thử lại.'));
            }
          }}
          disabled={holding || heldBookings.length !== ranges.length}
        >
          Xác nhận đặt sân
        </Button>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          Bỏ giữ chỗ
        </Button>
      </div>
    </div>
  );
}
