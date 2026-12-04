import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { courtsApi } from '../../api/courts.api';
import { BlockSlotForm, OpeningHoursForm, PriceForm } from '../../components/admin';
import { DatePicker, SlotGrid } from '../../components/booking';
import { useToast } from '../../components/ui';
import { toLocalDateString } from '../../utils';

export default function SchedulePage() {
  const { id } = useParams<{ id: string }>();
  const [courtName, setCourtName] = useState<string>('');
  const toast = useToast();

  useEffect(() => {
    let isCurrent = true;
    if (!id) return undefined;

    courtsApi
      .get(id)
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

  const [date, setDate] = useState<string>(() => toLocalDateString());
  const [blocked, setBlocked] = useState<number[]>([12, 13]);
  const ok = (msg: string) => () => toast(msg);

  return (
    <>
      <h2>Lịch và giá · Sân {courtName}</h2>
      <div className="grid" style={{ margin: '16px 0' }}>
        <OpeningHoursForm onSubmit={ok('Đã lưu giờ mở cửa.')} />
        <PriceForm onSubmit={ok('Đã lưu bảng giá.')} />
        <BlockSlotForm onSubmit={ok('Đã chặn khung giờ.')} />
      </div>
      <div className="card">
        <div className="row sp" style={{ marginBottom: 12 }}>
          <h3>Khung giờ theo ngày</h3>
          <DatePicker value={date} onChange={setDate} />
        </div>
        <SlotGrid
          taken={blocked}
          onToggle={(hour) =>
            setBlocked((current) =>
              current.includes(hour) ? current.filter((item) => item !== hour) : [...current, hour],
            )
          }
        />
        <p className="mute" style={{ marginTop: 12 }}>
          Ô gạch ngang là giờ đã bị chặn hoặc đã có người đặt.
        </p>
      </div>
    </>
  );
}
