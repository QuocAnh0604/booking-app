import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { VenueInfo, PriceTable, CourtList, SelectedSlotSummary } from '../../components/venue';
import { DatePicker, SlotGrid } from '../../components/booking';
import { ErrorState, useToast } from '../../components/ui';
import { useCatalog } from '../../context/CatalogContext';

export default function VenueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { venues, courts, loadAvailability } = useCatalog();
  const venue = venues.find((v) => String(v.id) === id);
  const venueCourts = courts.filter((c) => c.venueId === venue?.id && c.active);
  const [date, setDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });
  const [courtId, setCourtId] = useState();
  const [selected, setSelected] = useState([]);
  const [availability, setAvailability] = useState(null);
  useEffect(() => { if (!courtId && venueCourts[0]) setCourtId(venueCourts[0].id); }, [courtId, venueCourts]);
  useEffect(() => {
    if (!courtId || !date) return undefined;
    let active = true;
    const refresh = () => loadAvailability(courtId, date).then((next) => {
      if (!active) return;
      setAvailability(next);
      const busyHours = (next.busy || []).flatMap((slot) => {
        const from = new Date(slot.startAt).getHours();
        const to = new Date(slot.endAt).getHours();
        return Array.from({ length: Math.max(0, to - from) }, (_, index) => from + index);
      });
      setSelected((current) => current.filter((hour) => !busyHours.includes(hour)));
    }).catch(() => { if (active) setAvailability(null); });
    const onFocus = () => refresh();
    const onVisibilityChange = () => { if (document.visibilityState === 'visible') refresh(); };
    refresh();
    const interval = window.setInterval(refresh, 5000);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [courtId, date, loadAvailability]);
  if (!venue) return <ErrorState text="Không tìm thấy venue này." />;
  const toRanges = (hours) =>
    [...hours]
      .sort((a, b) => a - b)
      .reduce((acc, h) => {
        const last = acc[acc.length - 1];
        if (last && last.to === h) last.to = h + 1; // start của giờ này trùng end của khoảng trước -> nối
        else acc.push({ from: h, to: h + 1 });
        return acc;
      }, []);
  const court = venueCourts.find((c) => c.id === courtId);
  const priceOf = () => court?.basePrice || venue.price || 0;
  const hours = [...selected].sort((a, b) => a - b);
  const ranges = toRanges(hours);
  const total = hours.reduce((t, h) => t + priceOf(h), 0);
  const toggle = (h) => setSelected((s) => (s.includes(h) ? s.filter((x) => x !== h) : [...s, h]));
  const statusByHour = (availability?.busy || []).reduce((result, slot) => {
    const from = new Date(slot.startAt).getHours();
    const to = new Date(slot.endAt).getHours();
    for (let hour = from; hour < to; hour += 1) result[hour] = slot.status;
    return result;
  }, {});
  const taken = Object.keys(statusByHour).map(Number);
  const submitBooking = async () => {
    const latest = await loadAvailability(courtId, date).catch(() => null);
    if (!latest) {
      toast('Không thể kiểm tra trạng thái sân. Vui lòng thử lại.');
      return;
    }
    const busyHours = latest.busy.flatMap((slot) => {
      const from = new Date(slot.startAt).getHours();
      const to = new Date(slot.endAt).getHours();
      return Array.from({ length: Math.max(0, to - from) }, (_, index) => from + index);
    });
    setAvailability(latest);
    if (hours.some((hour) => busyHours.includes(hour))) {
      setSelected((current) => current.filter((hour) => !busyHours.includes(hour)));
      toast('Một hoặc nhiều khung giờ vừa được người khác giữ. Vui lòng chọn lại.');
      return;
    }
    navigate('/bookings/new/confirm', { state: { venue: venue.name, venueId: venue.id, court: court.name, courtId: court.id, date, from: hours[0], to: hours[hours.length - 1] + 1, ranges, total } });
  };

  return (
    <div className="wrap cols">
      <div>
        <VenueInfo venue={venue} />
        <PriceTable venue={venue} />
        <div className="row sp" style={{ marginBottom: 12 }}><h3>Chọn ngày và sân</h3><DatePicker value={date} onChange={(value) => { setDate(value); setSelected([]); }} /></div>
        <CourtList courts={venueCourts} value={courtId} onChange={(c) => { setCourtId(c); setSelected([]); }} />
        <div className="card" style={{ marginTop: 12 }}>
          <SlotGrid taken={taken} statusByHour={statusByHour} selected={selected} priceOf={priceOf} onToggle={toggle} />
          <div className="slot-legend" aria-label="Chú thích trạng thái khung giờ">
            <span><i className="slot-legend-dot slot-legend-confirmed" />Đã đặt</span>
            <span><i className="slot-legend-dot slot-legend-held" />Đang giữ</span>
            {/* <span><i className="slot-legend-dot slot-legend-pending" />Chờ duyệt</span> */}
          </div>
          {/* <p className="mute" style={{ marginTop: 12 }}>Ô có màu là khung giờ đã được giữ hoặc đặt.</p>
          <p className="mute" style={{ marginTop: 12 }}>Ô gạch ngang đã có người đặt.</p> */}
        </div>
      </div>
      <SelectedSlotSummary court={court} hours={hours} total={total}
        onSubmit={submitBooking} />
    </div>
  );
}
