import { useState } from 'react';
import { BookingFilter, BookingList } from '../../components/booking';
import { EmptyState } from '../../components/ui';
import { useMockData } from '../../context/MockDataContext';

export default function MyBookingsPage() {
  const [status, setStatus] = useState('');
  const { bookings } = useMockData();
  const list = bookings.filter((b) => !status || b.status === status);
  return (
    <div className="wrap">
      <h2>Lịch đặt của tôi</h2>
      <BookingFilter status={status} onStatus={setStatus} />
      {list.length ? <BookingList bookings={list} /> : <EmptyState text="Chưa có lịch đặt nào." />}
    </div>
  );
}
