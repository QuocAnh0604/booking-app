import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BOOKING_STATUS_CONFIG, CALENDAR_CELL_CLASS_MAP } from '../constants';
import type {
  BookingCustomerSummary,
  BookingRange,
  BookingStatus,
  BookingUserSummary,
  BookingView,
  CalendarCell,
  CourtView,
  VenueView,
} from '../types';
import { Button, ConfirmDialog, Input, Modal, Select, Table } from './ui';

const fmt = (amount: number | string | null | undefined): string =>
  `${Number(amount || 0).toLocaleString('vi-VN')}đ`;

export const StatusBadge = ({ status }: { readonly status: BookingStatus | string }) => {
  const config =
    status in BOOKING_STATUS_CONFIG
      ? BOOKING_STATUS_CONFIG[status as BookingStatus]
      : undefined;
  const label = config?.label ?? status;
  const cls = config?.badgeClass ?? '';
  return <span className={`badge ${cls}`}>{label}</span>;
};

export interface DatePickerProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export const DatePicker = ({ value, onChange }: DatePickerProps) => (
  <input
    type="date"
    style={{ width: 'auto' }}
    value={value}
    onChange={(e) => onChange(e.target.value)}
  />
);

export interface SlotGridProps {
  readonly from?: number;
  readonly to?: number;
  readonly taken?: readonly number[];
  readonly statusByHour?: Readonly<Record<number, string>>;
  readonly selected?: readonly number[];
  readonly priceOf?: (hour: number) => number;
  readonly onToggle: (hour: number) => void;
}

// taken: giờ đã kín · selected: giờ đang chọn · priceOf(h): giá từng giờ
export function SlotGrid({
  from = 6,
  to = 22,
  taken = [],
  statusByHour = {},
  selected = [],
  priceOf,
  onToggle,
}: SlotGridProps) {
  const hours = Array.from({ length: to - from }, (_, i) => from + i);
  return (
    <div className="slots">
      {hours.map((hour) => (
        <button
          key={hour}
          type="button"
          disabled={taken.includes(hour)}
          onClick={() => onToggle(hour)}
          className={`slot ${selected.includes(hour) ? 'sel' : ''} ${
            statusByHour[hour] ? `slot-${statusByHour[hour].toLowerCase()}` : ''
          }`}
        >
          {hour}:00{priceOf && <small>{Math.round(priceOf(hour) / 1000)}k</small>}
        </button>
      ))}
    </div>
  );
}

export interface BookingSummaryData {
  readonly venue: string;
  readonly court: string;
  readonly date: string;
  readonly from: number;
  readonly to: number;
  readonly total: number;
  readonly ranges?: readonly BookingRange[];
  readonly user?: BookingUserSummary;
}

export const BookingSummary = ({ booking }: { readonly booking: BookingSummaryData }) => (
  <div className="card">
    <table>
      <tbody>
        <tr>
          <th>Khách hàng:</th>
          <td>{booking.user?.fullName || booking.user?.name || booking.user?.email}</td>
        </tr>
        <tr>
          <th>Số điện thoại:</th>
          <td>{booking.user?.phone || 'Không có'}</td>
        </tr>
        <tr>
          <th>Cơ sở</th>
          <td>{booking.venue}</td>
        </tr>
        <tr>
          <th>Sân</th>
          <td>{booking.court}</td>
        </tr>
        <tr>
          <th>Ngày</th>
          <td>{booking.date}</td>
        </tr>
        <tr>
          <th>Giờ</th>
          <td>
            {booking.ranges?.length
              ? booking.ranges.map((range) => `${range.from}:00 – ${range.to}:00`).join(', ')
              : `${booking.from}:00 – ${booking.to}:00`}
          </td>
        </tr>
        <tr>
          <th>Tổng thời gian</th>
          <td>
            {booking.ranges?.length
              ? booking.ranges.reduce((total, range) => total + range.to - range.from, 0)
              : booking.to - booking.from}{' '}
            giờ
          </td>
        </tr>
        <tr>
          <th>Tổng</th>
          <td>
            <b>{fmt(booking.total)}</b>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
);

export interface HoldCountdownProps {
  readonly seconds?: number;
  readonly onExpire?: () => void;
}

export function HoldCountdown({ seconds = 600, onExpire }: HoldCountdownProps) {
  const [left, setLeft] = useState<number>(seconds);
  useEffect(() => {
    if (left <= 0) {
      onExpire?.();
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, onExpire]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="card" style={{ margin: '16px 0', borderColor: 'var(--hold)' }}>
      <div className="row sp">
        <span>Sân đang được giữ cho bạn</span>
        <b style={{ fontSize: 26, fontVariantNumeric: 'tabular-nums' }}>
          {mm}:{ss}
        </b>
      </div>
    </div>
  );
}

export interface BookingFilterProps {
  readonly status: string;
  readonly onStatus: (status: string) => void;
  readonly children?: ReactNode;
}

export const BookingFilter = ({ status, onStatus, children }: BookingFilterProps) => (
  <div className="row" style={{ margin: '14px 0' }}>
    <Select
      style={{ width: 'auto' }}
      value={status}
      onChange={(e) => onStatus(e.target.value)}
      options={[
        { value: '', label: 'Mọi trạng thái' },
        ...Object.entries(BOOKING_STATUS_CONFIG).map(([value, item]) => ({
          value,
          label: item.label,
        })),
      ]}
    />
    {children}
  </div>
);

export const BookingCard = ({ booking }: { readonly booking: BookingView }) => (
  <div className="card">
    <div className="row sp">
      <h3>{booking.venue}</h3>
      <StatusBadge status={booking.status} />
    </div>
    <p className="mute">
      {booking.court} · {booking.date} · {booking.from}:00–{booking.to}:00
    </p>
    {booking.reason && <p className="mute">Lý do: {booking.reason}</p>}
    <Link className="btn ghost sm" style={{ marginTop: 12 }} to={`/my-bookings/${booking.id}`}>
      Xem chi tiết
    </Link>
  </div>
);

export const BookingList = ({ bookings }: { readonly bookings: readonly BookingView[] }) => (
  <div className="grid">
    {bookings.map((booking) => (
      <BookingCard key={booking.id} booking={booking} />
    ))}
  </div>
);

export interface BookingDetailProps {
  readonly booking: BookingView;
  readonly children?: ReactNode;
}

export const BookingDetail = ({ booking, children }: BookingDetailProps) => (
  <div className="card">
    <div className="row sp">
      <h2>Booking #{booking.id}</h2>
      <StatusBadge status={booking.status} />
    </div>
    <BookingSummary booking={booking} />
    {booking.reason && <p style={{ margin: '12px 0' }}>Lý do: {booking.reason}</p>}
    {children}
  </div>
);

export interface CancelBookingDialogProps {
  readonly open: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export const CancelBookingDialog = ({ open, onConfirm, onClose }: CancelBookingDialogProps) => (
  <ConfirmDialog
    open={open}
    danger
    title="Huỷ lịch đặt?"
    confirmText="Huỷ đặt sân"
    message="Bạn sẽ mất khung giờ này. Thao tác không thể hoàn tác."
    onConfirm={onConfirm}
    onClose={onClose}
  />
);

// ---- Admin ----
export interface StatCardProps {
  readonly value: number | string;
  readonly label: string;
  readonly color?: string;
}

export const StatCard = ({ value, label, color }: StatCardProps) => (
  <div className="card stat">
    <b style={{ color }}>{value}</b>
    {label}
  </div>
);

export interface ReportFilterProps {
  readonly month: string;
  readonly onChange: (month: string) => void;
}

export const ReportFilter = ({ month, onChange }: ReportFilterProps) => (
  <Select
    style={{ width: 'auto' }}
    value={month}
    onChange={(e) => onChange(e.target.value)}
    options={['2026-11', '2026-10', '2026-09']}
  />
);

export interface MonthlyBookingChartProps {
  readonly data?: readonly (readonly [string, number])[];
}

export const MonthlyBookingChart = ({ data = [] }: MonthlyBookingChartProps) => (
  <div className="card">
    <h3>Booking theo tháng</h3>
    <div className="bars monthly-bars">
      {data.map(([monthKey, count]) => (
        <div key={monthKey} style={{ height: `${count}%` }}>
          <strong className="bar-value">{count}</strong>
          <span>{monthKey}</span>
        </div>
      ))}
    </div>
  </div>
);

export const StatusChart = ({ counts }: { readonly counts: Readonly<Record<string, number>> }) => {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  return (
    <div className="card">
      <h3>Theo trạng thái</h3>
      {Object.entries(counts).map(([statusKey, count]) => (
        <div key={statusKey} style={{ margin: '10px 0' }}>
          <div className="row sp">
            <StatusBadge status={statusKey} />
            <span>{count}</span>
          </div>
          <div style={{ height: 8, background: 'var(--line)', borderRadius: 4, marginTop: 4 }}>
            <div
              style={{
                height: 8,
                width: `${(count / total) * 100}%`,
                background: 'var(--pri)',
                borderRadius: 4,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export interface VenueCalendarListProps {
  readonly venues: readonly VenueView[];
  readonly selectedVenueId: string | null;
}

export function VenueCalendarList({ venues, selectedVenueId }: VenueCalendarListProps) {
  const navigate = useNavigate();

  return (
    <div className="card calendar-venue-picker">
      <label htmlFor="calendar-venue">Chọn khu vực sân</label>
      <select
        id="calendar-venue"
        value={selectedVenueId || ''}
        onChange={(event) =>
          navigate(
            event.target.value
              ? `/admin/calendar?venueId=${event.target.value}`
              : '/admin/calendar',
          )
        }
      >
        <option value="">Tất cả khu vực</option>
        {venues.map((venue) => (
          <option value={venue.id} key={venue.id}>
            {venue.name} · {venue.courts} sân
          </option>
        ))}
      </select>
      <small className="mute">
        Chọn một khu vực để xem riêng các sân tương ứng trong lưới lịch.
      </small>
    </div>
  );
}

export interface BookingActionsProps {
  readonly booking: BookingView;
  readonly onApprove: (booking: BookingView) => void;
  readonly onReject: (booking: BookingView) => void;
  readonly onCancel: (booking: BookingView) => void;
}

export const BookingActions = ({
  booking,
  onApprove,
  onReject,
  onCancel,
}: BookingActionsProps) => (
  <div className="row">
    {booking.status === 'PENDING' && (
      <>
        <Button size="sm" onClick={() => onApprove(booking)}>
          Duyệt
        </Button>
        <Button size="sm" variant="bad" onClick={() => onReject(booking)}>
          Từ chối
        </Button>
      </>
    )}
    {booking.status === 'CONFIRMED' && (
      <Button size="sm" variant="ghost" onClick={() => onCancel(booking)}>
        Huỷ
      </Button>
    )}
  </div>
);

export interface BookingTableProps {
  readonly rows: readonly BookingView[];
  readonly onApprove: (booking: BookingView) => void;
  readonly onReject: (booking: BookingView) => void;
  readonly onCancel: (booking: BookingView) => void;
  readonly onView: (booking: BookingView) => void;
}

export const BookingTable = ({
  rows,
  onApprove,
  onReject,
  onCancel,
  onView,
}: BookingTableProps) => (
  <Table<BookingView>
    rows={rows}
    columns={[
      {
        key: 'customer',
        title: 'Khách',
        render: (booking) => booking.customer?.name || booking.user?.fullName || '—',
      },
      { key: 'court', title: 'Sân', render: (booking) => `${booking.venue} · ${booking.court}` },
      {
        key: 'time',
        title: 'Giờ',
        render: (booking) => `${booking.date} ${booking.from}–${booking.to}h`,
      },
      {
        key: 'status',
        title: 'Trạng thái',
        render: (booking) => <StatusBadge status={booking.status} />,
      },
      {
        key: 'detail',
        title: 'Chi tiết',
        render: (booking) => (
          <Button size="sm" variant="ghost" onClick={() => onView(booking)}>
            Xem chi tiết
          </Button>
        ),
      },
      {
        key: 'act',
        title: '',
        render: (booking) => (
          <BookingActions
            booking={booking}
            onApprove={onApprove}
            onReject={onReject}
            onCancel={onCancel}
          />
        ),
      },
    ]}
  />
);

export const CustomerInfo = ({
  customer,
}: {
  readonly customer?: BookingCustomerSummary;
}) => {
  if (!customer) return null;
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3>Khách hàng</h3>
      <p>{customer.name}</p>
      <p className="mute">
        {customer.phone} · {customer.email}
      </p>
    </div>
  );
};

export interface ReasonDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly onSubmit: (reason: string) => void;
  readonly onClose: () => void;
}

export function ReasonDialog({ open, title, onSubmit, onClose }: ReasonDialogProps) {
  const [reason, setReason] = useState<string>('');
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <Input
        label="Lý do (bắt buộc)"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Ví dụ: sân bảo trì"
      />
      <div className="row" style={{ marginTop: 14 }}>
        <Button
          variant="bad"
          disabled={!reason.trim()}
          onClick={() => {
            onSubmit(reason);
            setReason('');
          }}
        >
          Xác nhận
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </Modal>
  );
}

export interface CourtTimeGridProps {
  readonly courts: readonly CourtView[];
  readonly cells?: Readonly<Record<string, CalendarCell>>;
  readonly from?: number;
  readonly to?: number;
}

// Lịch dạng lưới: hàng = giờ, cột = sân. cells: { 'courtId-hour': { type: 'booked'|'hold'|'block', label } }
export function CourtTimeGrid({ courts, cells = {}, from = 7, to = 19 }: CourtTimeGridProps) {
  return (
    <div className="card tw cal">
      <table>
        <thead>
          <tr>
            <th>Giờ</th>
            {courts.map((court) => (
              <th key={court.id}>{court.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: to - from }, (_, i) => from + i).map((hour) => (
            <tr key={hour}>
              <th>{hour}:00</th>
              {courts.map((court) => {
                const cell = cells[`${court.id}-${hour}`];
                return (
                  <td key={court.id} className={cell ? CALENDAR_CELL_CLASS_MAP[cell.type] : ''}>
                    {cell?.label}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
