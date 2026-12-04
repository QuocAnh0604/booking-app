import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { BookingActions, BookingDetail, CustomerInfo, ReasonDialog } from '../../components/booking';
import { ErrorState, useToast } from '../../components/ui';
import { useBookings } from '../../context/BookingContext';

export default function AdminBookingDetailPage() {
  const { id } = useParams();
  const toast = useToast();
const { bookings, updateBooking } = useBookings();
  const [reject, setReject] = useState(false);
  const booking = bookings.find((b) => String(b.id) === id);
  if (!booking) return <ErrorState text="Không tìm thấy booking này." />;
  return (
    <div style={{ maxWidth: 640 }}>
      <BookingDetail booking={booking}>
        <CustomerInfo customer={booking.customer} />
        <div style={{ marginTop: 16 }}>
        <BookingActions booking={booking} onApprove={() => { updateBooking(booking.id, { status: 'CONFIRMED' }); toast('Đã duyệt booking.'); }} onReject={() => setReject(true)} onCancel={() => { updateBooking(booking.id, { status: 'CANCELLED' }); toast('Đã huỷ booking.'); }} />
        </div>
      </BookingDetail>
      <ReasonDialog open={reject} title="Từ chối booking" onSubmit={(reason) => { updateBooking(booking.id, { status: 'REJECTED', reason }); setReject(false); toast('Đã từ chối booking.'); }} onClose={() => setReject(false)} />
    </div>
  );
}
