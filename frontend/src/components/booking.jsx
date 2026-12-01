import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { STATUS, fmt, monthly } from '../data/mock';
import { Button, ConfirmDialog, Input, Modal, Select, Table } from './ui';

export const StatusBadge = ({ status }) => {
  const [label, cls] = STATUS[status] || [status, ''];
  return <span className={`badge ${cls}`}>{label}</span>;
};

export const DatePicker = ({ value, onChange }) => (
  <input type="date" style={{ width: 'auto' }} value={value} onChange={(e) => onChange(e.target.value)} />
);

// taken: giờ đã kín · selected: giờ đang chọn · priceOf(h): giá từng giờ
export function SlotGrid({ from = 6, to = 22, taken = [], selected = [], priceOf, onToggle }) {
  const hours = Array.from({ length: to - from }, (_, i) => from + i);
  return (
    <div className="slots">
      {hours.map((h) => (
        <button key={h} type="button" disabled={taken.includes(h)} onClick={() => onToggle(h)}
          className={`slot ${selected.includes(h) ? 'sel' : ''}`}>
          {h}:00{priceOf && <small>{Math.round(priceOf(h) / 1000)}k</small>}
        </button>
      ))}
    </div>
  );
}

export const BookingSummary = ({ booking }) => (
  <div className="card">
    <table><tbody>
      <tr><th>Sân</th><td>{booking.venue} · {booking.court}</td></tr>
      <tr><th>Ngày</th><td>{booking.date}</td></tr>
      <tr><th>Giờ</th><td>{booking.from}:00 – {booking.to}:00</td></tr>
      <tr><th>Tổng</th><td><b>{fmt(booking.total)}</b></td></tr>
    </tbody></table>
  </div>
);

export function HoldCountdown({ seconds = 600, onExpire }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) { onExpire?.(); return; }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="card" style={{ margin: '16px 0', borderColor: 'var(--hold)' }}>
      <div className="row sp"><span>Sân đang được giữ cho bạn</span><b style={{ fontSize: 26, fontVariantNumeric: 'tabular-nums' }}>{mm}:{ss}</b></div>
    </div>
  );
}

export const BookingFilter = ({ status, onStatus, children }) => (
  <div className="row" style={{ margin: '14px 0' }}>
    <Select style={{ width: 'auto' }} value={status} onChange={(e) => onStatus(e.target.value)}
      options={[{ value: '', label: 'Mọi trạng thái' }, ...Object.entries(STATUS).map(([value, [label]]) => ({ value, label }))]} />
    {children}
  </div>
);

export const BookingCard = ({ booking }) => (
  <div className="card">
    <div className="row sp"><h3>{booking.venue}</h3><StatusBadge status={booking.status} /></div>
    <p className="mute">{booking.court} · {booking.date} · {booking.from}:00–{booking.to}:00</p>
    {booking.reason && <p className="mute">Lý do: {booking.reason}</p>}
    <Link className="btn ghost sm" style={{ marginTop: 12 }} to={`/my-bookings/${booking.id}`}>Xem chi tiết</Link>
  </div>
);

export const BookingList = ({ bookings }) => (
  <div className="grid">{bookings.map((b) => <BookingCard key={b.id} booking={b} />)}</div>
);

export const BookingDetail = ({ booking, children }) => (
  <div className="card">
    <div className="row sp"><h2>Booking #{booking.id}</h2><StatusBadge status={booking.status} /></div>
    <BookingSummary booking={booking} />
    {booking.reason && <p style={{ margin: '12px 0' }}>Lý do: {booking.reason}</p>}
    {children}
  </div>
);

export const CancelBookingDialog = ({ open, onConfirm, onClose }) => (
  <ConfirmDialog open={open} danger title="Huỷ lịch đặt?" confirmText="Huỷ đặt sân"
    message="Bạn sẽ mất khung giờ này. Thao tác không thể hoàn tác." onConfirm={onConfirm} onClose={onClose} />
);

// ---- Admin ----
export const StatCard = ({ value, label, color }) => (
  <div className="card stat"><b style={{ color }}>{value}</b>{label}</div>
);

export const ReportFilter = ({ month, onChange }) => (
  <Select style={{ width: 'auto' }} value={month} onChange={(e) => onChange(e.target.value)}
    options={['2026-11', '2026-10', '2026-09']} />
);

export const MonthlyBookingChart = ({ data = monthly }) => (
  <div className="card">
    <h3>Booking theo tháng</h3>
    <div className="bars" style={{ margin: '20px 0 28px' }}>
      {data.map(([m, v]) => <div key={m} style={{ height: `${v}%` }}><span>{m}</span></div>)}
    </div>
  </div>
);

export const StatusChart = ({ counts }) => {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  return (
    <div className="card">
      <h3>Theo trạng thái</h3>
      {Object.entries(counts).map(([k, v]) => (
        <div key={k} style={{ margin: '10px 0' }}>
          <div className="row sp"><StatusBadge status={k} /><span>{v}</span></div>
          <div style={{ height: 8, background: 'var(--line)', borderRadius: 4, marginTop: 4 }}>
            <div style={{ height: 8, width: `${(v / total) * 100}%`, background: 'var(--pri)', borderRadius: 4 }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export const BookingTable = ({ rows, onApprove, onReject, onCancel }) => (
  <Table rows={rows} columns={[
    { key: 'id', title: 'Mã', render: (b) => <Link to={`/admin/bookings/${b.id}`}>#{b.id}</Link> },
    { key: 'customer', title: 'Khách', render: (b) => b.customer.name },
    { key: 'court', title: 'Sân', render: (b) => `${b.venue} · ${b.court}` },
    { key: 'time', title: 'Giờ', render: (b) => `${b.date} ${b.from}–${b.to}h` },
    { key: 'status', title: 'Trạng thái', render: (b) => <StatusBadge status={b.status} /> },
    { key: 'act', title: '', render: (b) => <BookingActions booking={b} onApprove={onApprove} onReject={onReject} onCancel={onCancel} /> },
  ]} />
);

export const BookingActions = ({ booking, onApprove, onReject, onCancel }) => (
  <div className="row">
    {booking.status === 'PENDING' && (<>
      <Button size="sm" onClick={() => onApprove(booking)}>Duyệt</Button>
      <Button size="sm" variant="bad" onClick={() => onReject(booking)}>Từ chối</Button>
    </>)}
    {booking.status === 'APPROVED' && <Button size="sm" variant="ghost" onClick={() => onCancel(booking)}>Huỷ</Button>}
  </div>
);

export const CustomerInfo = ({ customer }) => (
  <div className="card" style={{ marginTop: 16 }}>
    <h3>Khách hàng</h3>
    <p>{customer.name}</p><p className="mute">{customer.phone} · {customer.email}</p>
  </div>
);

export function ReasonDialog({ open, title, onSubmit, onClose }) {
  const [reason, setReason] = useState('');
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <Input label="Lý do (bắt buộc)" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ví dụ: sân bảo trì" />
      <div className="row" style={{ marginTop: 14 }}>
        <Button variant="bad" disabled={!reason.trim()} onClick={() => { onSubmit(reason); setReason(''); }}>Xác nhận</Button>
        <Button variant="ghost" onClick={onClose}>Đóng</Button>
      </div>
    </Modal>
  );
}

// Lịch dạng lưới: hàng = giờ, cột = sân. cells: { 'courtId-hour': { type: 'booked'|'hold'|'block', label } }
export function CourtTimeGrid({ courts, cells = {}, from = 7, to = 19 }) {
  const cls = { booked: 'o', hold: 'h', block: 'x' };
  return (
    <div className="card tw cal">
      <table>
        <thead><tr><th>Giờ</th>{courts.map((c) => <th key={c.id}>{c.name}</th>)}</tr></thead>
        <tbody>
          {Array.from({ length: to - from }, (_, i) => from + i).map((h) => (
            <tr key={h}><th>{h}:00</th>
              {courts.map((c) => { const x = cells[`${c.id}-${h}`]; return <td key={c.id} className={x ? cls[x.type] : ''}>{x?.label}</td>; })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
