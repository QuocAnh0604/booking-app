import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { BookingDetail, CancelBookingDialog } from '../../components/booking';
import { Button, ErrorState, useToast } from '../../components/ui';
import { CANCELLABLE_BOOKING_STATUSES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';
import { estimateCancellationFee, formatCurrency, toastOutcome } from '../../utils';

export default function MyBookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { user } = useAuth();
  const { bookings, updateBooking } = useBookings();
  const [open, setOpen] = useState<boolean>(false);

  const booking = bookings.find((item) => String(item.id) === id);
  if (!booking) return <ErrorState text="Không tìm thấy lịch đặt này." />;

  // Only the owner pays; the backend computes and stores the real fee.
  const { rate, fee } =
    booking.userId === user?.id
      ? estimateCancellationFee(booking.total, booking.startAt)
      : { rate: 0, fee: 0 };
  const feeMessage =
    rate === 0
      ? 'Huỷ lúc này được miễn phí. Bạn sẽ mất khung giờ này, thao tác không thể hoàn tác.'
      : `Huỷ lúc này mất ${Math.round(rate * 100)}% phí: ${formatCurrency(fee)}. Thao tác không thể hoàn tác.`;

  return (
    <div className="wrap" style={{ maxWidth: 640 }}>
      <BookingDetail booking={booking}>
        {CANCELLABLE_BOOKING_STATUSES.includes(booking.status) && (
          <Button variant="bad" onClick={() => setOpen(true)}>
            Huỷ đặt sân
          </Button>
        )}
      </BookingDetail>
      <CancelBookingDialog
        open={open}
        message={feeMessage}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          void toastOutcome(
            updateBooking(booking.id, { status: 'CANCELLED' }),
            toast,
            'Đã huỷ lịch đặt.',
            'Không thể huỷ lịch đặt.',
          );
        }}
      />
    </div>
  );
}
