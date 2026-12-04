import { useState } from 'react';
import {
  BookingFilter,
  BookingTable,
  ReasonDialog,
  StatusBadge,
} from '../../components/booking';
import { ConfirmDialog, Modal, Pagination, useToast } from '../../components/ui';
import { useBookings } from '../../context/BookingContext';
import type { BookingView, UpdateBookingInput } from '../../types';

interface BookingActionState {
  readonly type: 'approve' | 'reject' | 'cancel';
  readonly booking: BookingView;
}

export default function BookingsPage() {
  const toast = useToast();
  const { managementBookings, updateBooking } = useBookings();
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [action, setAction] = useState<BookingActionState | null>(null);
  const [detail, setDetail] = useState<BookingView | null>(null);

  const rows = managementBookings.filter((booking) => !status || booking.status === status);
  const done = (message: string, changes: UpdateBookingInput = {}) => {
    if (action?.booking) void updateBooking(action.booking.id, changes);
    setAction(null);
    toast(message);
  };

  return (
    <>
      <h2>Quản lý booking</h2>
      <BookingFilter status={status} onStatus={setStatus} />
      <BookingTable
        rows={rows}
        onApprove={(booking) => setAction({ type: 'approve', booking })}
        onReject={(booking) => setAction({ type: 'reject', booking })}
        onCancel={(booking) => setAction({ type: 'cancel', booking })}
        onView={setDetail}
      />
      <Pagination page={page} pages={1} onChange={setPage} />
      <ConfirmDialog
        open={action?.type === 'approve'}
        title="Duyệt booking?"
        message={`Booking #${action?.booking.id} sẽ được xác nhận cho khách.`}
        onConfirm={() => done('Đã duyệt booking.', { status: 'CONFIRMED' })}
        onClose={() => setAction(null)}
      />
      <ReasonDialog
        open={action?.type === 'reject'}
        title={`Từ chối booking #${action?.booking.id}`}
        onSubmit={(reason) => done('Đã từ chối booking.', { status: 'REJECTED', reason })}
        onClose={() => setAction(null)}
      />
      <ReasonDialog
        open={action?.type === 'cancel'}
        title={`Huỷ booking #${action?.booking.id}`}
        onSubmit={(reason) => done('Đã huỷ booking.', { status: 'CANCELLED', reason })}
        onClose={() => setAction(null)}
      />
      <Modal
        open={Boolean(detail)}
        title={`Chi tiết booking #${detail?.id}`}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <table>
            <tbody>
              <tr>
                <th>Khách hàng</th>
                <td>{detail.customer?.name || detail.user?.fullName || detail.user?.email || '—'}</td>
              </tr>
              <tr>
                <th>Email</th>
                <td>{detail.customer?.email || detail.user?.email || '—'}</td>
              </tr>
              <tr>
                <th>Cơ sở</th>
                <td>{detail.venue}</td>
              </tr>
              <tr>
                <th>Sân</th>
                <td>{detail.court}</td>
              </tr>
              <tr>
                <th>Ngày</th>
                <td>{detail.date}</td>
              </tr>
              <tr>
                <th>Giờ</th>
                <td>
                  {detail.from}:00 – {detail.to}:00
                </td>
              </tr>
              <tr>
                <th>Trạng thái</th>
                <td>
                  <StatusBadge status={detail.status} />
                </td>
              </tr>
              <tr>
                <th>Tổng</th>
                <td>
                  <b>{detail.total?.toLocaleString('vi-VN')} đ</b>
                </td>
              </tr>
              {detail.reason && (
                <tr>
                  <th>Lý do</th>
                  <td>{detail.reason}</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </Modal>
    </>
  );
}
