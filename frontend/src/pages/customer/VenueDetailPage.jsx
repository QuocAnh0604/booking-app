import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { VenueInfo, PriceTable, CourtList, SelectedSlotSummary } from '../../components/venue';
import { DatePicker, SlotGrid } from '../../components/booking';
import { ErrorState } from '../../components/ui';
import { useMockData } from '../../context/MockDataContext';

export default function VenueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { venues, courts } = useMockData();
  const venue = venues.find((v) => v.id === +id);
  const venueCourts = courts.filter((c) => c.venueId === venue?.id && c.active);
  const [date, setDate] = useState('2026-12-01');
  const [courtId, setCourtId] = useState(venueCourts[0]?.id);
  const [selected, setSelected] = useState([]);
  if (!venue) return <ErrorState text="Không tìm thấy venue này." />;

  const priceOf = (h) => (h >= 17 && h < 21 ? venue.peak : venue.price);
  const hours = [...selected].sort((a, b) => a - b);
  const total = hours.reduce((t, h) => t + priceOf(h), 0);
  const court = venueCourts.find((c) => c.id === courtId);
  const toggle = (h) => setSelected((s) => (s.includes(h) ? s.filter((x) => x !== h) : [...s, h]));
  // Giờ đã kín: lấy từ API theo (courtId, date)
  const taken = courtId === 1 ? [7, 8, 12] : [17, 18];

  return (
    <div className="wrap cols">
      <div>
        <VenueInfo venue={venue} />
        <PriceTable venue={venue} />
        <div className="row sp" style={{ marginBottom: 12 }}><h3>Chọn ngày và sân</h3><DatePicker value={date} onChange={setDate} /></div>
        <CourtList courts={venueCourts} value={courtId} onChange={(c) => { setCourtId(c); setSelected([]); }} />
        <div className="card" style={{ marginTop: 12 }}>
          <SlotGrid taken={taken} selected={selected} priceOf={priceOf} onToggle={toggle} />
          <p className="mute" style={{ marginTop: 12 }}>Ô gạch ngang đã có người đặt.</p>
        </div>
      </div>
      <SelectedSlotSummary court={court} hours={hours} total={total}
        onSubmit={() => navigate('/bookings/new/confirm', { state: { venue: venue.name, venueId: venue.id, court: court.name, courtId: court.id, date, from: hours[0], to: hours[hours.length - 1] + 1, total } })} />
    </div>
  );
}
