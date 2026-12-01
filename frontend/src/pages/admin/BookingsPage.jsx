import { useState } from 'react';
import { BookingFilter, BookingTable, ReasonDialog } from '../../components/booking';
import { ConfirmDialog, Pagination, useToast } from '../../components/ui';
import { useMockData } from '../../context/MockDataContext';

export default function BookingsPage() {
  const toast = useToast();
  const { bookings, updateBooking } = useMockData();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [action, setAction] = useState(null); // { type: 'approve'|'reject'|'cancel', booking }
  const rows = bookings.filter((b) => !status || b.status === status);
  const done = (msg, changes = {}) => { if (action?.booking) updateBooking(action.booking.id, changes); setAction(null); toast(msg); };
  return (
    <>
      <h2>Quản lý booking</h2>
      <BookingFilter status={status} onStatus={setStatus} />
      <BookingTable rows={rows}
        onApprove={(b) => setAction({ type: 'approve', booking: b })}
        onReject={(b) => setAction({ type: 'reject', booking: b })}
        onCancel={(b) => setAction({ type: 'cancel', booking: b })} />
      <Pagination page={page} pages={1} onChange={setPage} />
      <ConfirmDialog open={action?.type === 'approve'} title="Duyệt booking?" message={`Booking #${action?.booking.id} sẽ được xác nhận cho khách.`}
        onConfirm={() => done('Đã duyệt booking.', { status: 'APPROVED' })} onClose={() => setAction(null)} />
      <ReasonDialog open={action?.type === 'reject'} title={`Từ chối booking #${action?.booking.id}`} onSubmit={(reason) => done('Đã từ chối booking.', { status: 'REJECTED', reason })} onClose={() => setAction(null)} />
      <ReasonDialog open={action?.type === 'cancel'} title={`Huỷ booking #${action?.booking.id}`} onSubmit={(reason) => done('Đã huỷ booking.', { status: 'CANCELLED', reason })} onClose={() => setAction(null)} />
    </>
  );
}
