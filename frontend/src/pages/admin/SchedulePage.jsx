import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { OpeningHoursForm, PriceForm, BlockSlotForm } from '../../components/admin';
import { DatePicker, SlotGrid } from '../../components/booking';
import { useToast } from '../../components/ui';

export default function SchedulePage() {
  const { id } = useParams(); // id của court
  const toast = useToast();
  const [date, setDate] = useState('2026-12-01');
  const [blocked, setBlocked] = useState([12, 13]);
  const ok = (msg) => () => toast(msg);
  return (
    <>
      <h2>Lịch và giá · Sân #{id}</h2>
      <div className="grid" style={{ margin: '16px 0' }}>
        <OpeningHoursForm onSubmit={ok('Đã lưu giờ mở cửa.')} />
        <PriceForm onSubmit={ok('Đã lưu bảng giá.')} />
        <BlockSlotForm onSubmit={ok('Đã chặn khung giờ.')} />
      </div>
      <div className="card">
        <div className="row sp" style={{ marginBottom: 12 }}><h3>Khung giờ theo ngày</h3><DatePicker value={date} onChange={setDate} /></div>
        <SlotGrid taken={blocked} onToggle={(h) => setBlocked((b) => (b.includes(h) ? b.filter((x) => x !== h) : [...b, h]))} />
        <p className="mute" style={{ marginTop: 12 }}>Ô gạch ngang là giờ đã bị chặn hoặc đã có người đặt.</p>
      </div>
    </>
  );
}
