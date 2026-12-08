import { useState } from 'react';
import {
  BookingFilter,
  BookingTable,
  ReasonDialog,
  StatusBadge,
} from '../../components/booking';
import { Button, ConfirmDialog, Input, Modal, useToast } from '../../components/ui';
import { useBookings } from '../../context/BookingContext';
import type { BookingView, UpdateBookingInput } from '../../types';
import { toastOutcome } from '../../utils';
import { useAuth } from '../../context/AuthContext';

interface BookingActionState {
  readonly type: 'approve' | 'reject' | 'cancel';
  readonly booking: BookingView;
}

interface BookingEditState {
  readonly booking: BookingView;
  date: string;
  startTime: string;
  endTime: string;
  quantity: string;
  note: string;
}

export default function BookingsPage() {
  const toast = useToast();
  const { user } = useAuth();
  const { managementBookings, updateBooking, removeBooking } = useBookings();
  const [status, setStatus] = useState<string>('');
  const [action, setAction] = useState<BookingActionState | null>(null);
  const [detail, setDetail] = useState<BookingView | null>(null);
  const [editing, setEditing] = useState<BookingEditState | null>(null);
  const [removing, setRemoving] = useState<BookingView | null>(null);

  const rows = managementBookings.filter((booking) => !status || booking.status === status);
  const done = (message: string, changes: UpdateBookingInput = {}) => {
    if (action?.booking) {
      void toastOutcome(updateBooking(action.booking.id, changes), toast, message, 'Không thể cập nhật booking.');
    }
    setAction(null);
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
        onEdit={user?.role === 'ADMIN' ? (booking) => setEditing({
          booking,
          date: booking.date,
          startTime: `${String(booking.from).padStart(2, '0')}:00`,
          endTime: `${String(booking.to).padStart(2, '0')}:00`,
          quantity: String(booking.quantity),
          note: booking.note ?? '',
        }) : undefined}
        onDelete={user?.role === 'ADMIN' ? setRemoving : undefined}
      />
      <ConfirmDialog
        open={action?.type === 'approve'}
        title="Duyệt booking?"
        message={`Booking ${action?.booking.venue} sẽ được xác nhận cho khách.`}
        onConfirm={() => done('Đã duyệt booking.', { status: 'CONFIRMED' })}
        onClose={() => setAction(null)}
      />
      <ReasonDialog
        open={action?.type === 'reject'}
        title={`Từ chối booking ${action?.booking.venue}`}
        onSubmit={(reason) => done('Đã từ chối booking.', { status: 'REJECTED', reason })}
        onClose={() => setAction(null)}
      />
      <ReasonDialog
        open={action?.type === 'cancel'}
        title={`Huỷ booking ${action?.booking.venue}`}
        onSubmit={(reason) => done('Đã huỷ booking.', { status: 'CANCELLED', reason })}
        onClose={() => setAction(null)}
      />
      <Modal
        open={Boolean(detail)}
        title={`Chi tiết booking ${detail?.venue}`}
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
      <ConfirmDialog
        open={Boolean(removing)}
        danger
        title="Xóa booking?"
        message={`Booking ${removing?.venue} sẽ bị xóa vĩnh viễn. Thao tác này không thể hoàn tác.`}
        confirmText="Xóa booking"
        onConfirm={() => {
          if (!removing) return;
          const bookingId = removing.id;
          setRemoving(null);
          void toastOutcome(
            removeBooking(bookingId),
            toast,
            'Đã xóa booking.',
            'Không thể xóa booking.',
          );
        }}
        onClose={() => setRemoving(null)}
      />
      <Modal
        open={Boolean(editing)}
        title={`Sửa booking ${editing?.booking.venue}`}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <div className="form-grid">
            <Input
              label="Ngày"
              type="date"
              value={editing.date}
              onChange={(event) => setEditing({ ...editing, date: event.target.value })}
            />
            <Input
              label="Giờ bắt đầu"
              type="time"
              value={editing.startTime}
              onChange={(event) => setEditing({ ...editing, startTime: event.target.value })}
            />
            <Input
              label="Giờ kết thúc"
              type="time"
              value={editing.endTime}
              onChange={(event) => setEditing({ ...editing, endTime: event.target.value })}
            />
            <Input
              label="Số lượng"
              type="number"
              min={1}
              value={editing.quantity}
              onChange={(event) => setEditing({ ...editing, quantity: event.target.value })}
            />
            <Input
              label="Ghi chú"
              value={editing.note}
              onChange={(event) => setEditing({ ...editing, note: event.target.value })}
            />
            <div className="row" style={{ marginTop: 14 }}>
              <Button
                onClick={() => {
                  const current = editing;
                  const startAt = `${current.date}T${current.startTime}:00+07:00`;
                  const endAt = `${current.date}T${current.endTime}:00+07:00`;
                  setEditing(null);
                  void toastOutcome(
                    updateBooking(current.booking.id, {
                      startAt,
                      endAt,
                      quantity: Number(current.quantity),
                      note: current.note,
                    }),
                    toast,
                    'Đã cập nhật booking.',
                    'Không thể cập nhật booking.',
                  );
                }}
              >
                Lưu thay đổi
              </Button>
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Đóng
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
