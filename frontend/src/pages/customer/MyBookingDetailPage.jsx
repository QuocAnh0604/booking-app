import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { BookingDetail, CancelBookingDialog } from '../../components/booking';
import { Button, ErrorState, useToast } from '../../components/ui';
import { useBookings } from '../../context/BookingContext';

export default function MyBookingDetailPage() {
  const { id } = useParams();
  const toast = useToast();
const { bookings, updateBooking } = useBookings();
  const [open, setOpen] = useState(false);
  const booking = bookings.find((b) => String(b.id) === id);
  if (!booking) return <ErrorState text="Không tìm thấy lịch đặt này." />;
  return (
    <div className="wrap" style={{ maxWidth: 640 }}>
      <BookingDetail booking={booking}>
        {['PENDING', 'CONFIRMED', 'HELD'].includes(booking.status) && <Button variant="bad" onClick={() => setOpen(true)}>Huỷ đặt sân</Button>}
      </BookingDetail>
      <CancelBookingDialog open={open} onClose={() => setOpen(false)} onConfirm={() => { updateBooking(booking.id, { status: 'CANCELLED' }); setOpen(false); toast('Đã huỷ lịch đặt.'); }} />
    </div>
  );
}
