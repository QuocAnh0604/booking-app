import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { courtsApi } from '../../api/courts.api';
import { OpeningHoursForm, PriceForm, BlockSlotForm } from '../../components/admin';
import { DatePicker, SlotGrid } from '../../components/booking';
import { useToast } from '../../components/ui';
export default function SchedulePage() {
  const { id } = useParams(); // id của court
  const [courtName, setCourtName] = useState('');
  const toast = useToast();

  useEffect(() => {
    let isCurrent = true;
    if (!id) return undefined;

    courtsApi.get(id)
      .then((court) => {
        if (isCurrent) setCourtName(court.name);
      })
      .catch(() => {
        if (isCurrent) setCourtName('');
      });

    return () => {
      isCurrent = false;
    };
  }, [id]);
  const [date, setDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });
  const [blocked, setBlocked] = useState([12, 13]);
  const ok = (msg) => () => toast(msg);
  return (
    <>
      <h2>Lịch và giá · Sân {courtName}</h2>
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
