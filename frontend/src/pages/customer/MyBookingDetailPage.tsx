import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { BookingDetail, CancelBookingDialog } from '../../components/booking';
import { Button, ErrorState, useToast } from '../../components/ui';
import { CANCELLABLE_BOOKING_STATUSES } from '../../constants';
import { useBookings } from '../../context/BookingContext';

export default function MyBookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { bookings, updateBooking } = useBookings();
  const [open, setOpen] = useState<boolean>(false);

  const booking = bookings.find((item) => String(item.id) === id);
  if (!booking) return <ErrorState text="Không tìm thấy lịch đặt này." />;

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
        onClose={() => setOpen(false)}
        onConfirm={() => {
          void updateBooking(booking.id, { status: 'CANCELLED' });
          setOpen(false);
          toast('Đã huỷ lịch đặt.');
        }}
      />
    </div>
  );
}
