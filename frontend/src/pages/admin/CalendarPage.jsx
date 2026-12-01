import { useState } from 'react';
import { CourtTimeGrid, DatePicker } from '../../components/booking';
import { courts } from '../../data/mock';

// Dữ liệu mẫu: key = `${courtId}-${giờ}`. Thay bằng dữ liệu API theo ngày.
const cells = {
  '1-8': { type: 'booked', label: 'Trần Bình' }, '1-9': { type: 'booked', label: 'Trần Bình' },
  '2-18': { type: 'hold', label: 'Nguyễn An' }, '2-19': { type: 'hold', label: 'Nguyễn An' },
  '3-12': { type: 'block', label: 'Bảo trì' }, '3-13': { type: 'block', label: 'Bảo trì' },
};

export default function CalendarPage() {
  const [date, setDate] = useState('2026-12-01');
  return (
    <>
      <div className="row sp"><h2>Lịch các sân</h2><DatePicker value={date} onChange={setDate} /></div>
      <p className="mute" style={{ margin: '8px 0 14px' }}>Xanh: đã đặt · Vàng: chờ duyệt · Xám: chặn lịch</p>
      <CourtTimeGrid courts={courts} cells={cells} />
    </>
  );
}
