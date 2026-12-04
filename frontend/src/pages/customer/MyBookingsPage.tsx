import { useState } from 'react';
import { BookingFilter, BookingList } from '../../components/booking';
import { EmptyState } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useBookings } from '../../context/BookingContext';

export default function MyBookingsPage() {
  const [status, setStatus] = useState<string>('');
  const { user } = useAuth();
  const { bookings } = useBookings();

  const list = bookings.filter(
    (booking) => booking.userId === user?.id && (!status || booking.status === status),
  );

  return (
    <div className="wrap">
      <h2>Lịch đặt của tôi</h2>
      <BookingFilter status={status} onStatus={setStatus} />
      {list.length ? <BookingList bookings={list} /> : <EmptyState text="Chưa có lịch đặt nào." />}
    </div>
  );
}
