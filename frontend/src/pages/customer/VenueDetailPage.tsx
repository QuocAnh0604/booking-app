import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DatePicker, SlotGrid } from '../../components/booking';
import { ErrorState, useToast } from '../../components/ui';
import { CourtList, PriceTable, SelectedSlotSummary, VenueInfo } from '../../components/venue';
import { AVAILABILITY_POLL_INTERVAL_MS } from '../../constants';
import { useCatalog } from '../../context/CatalogContext';
import type { Availability, BookingConfirmState } from '../../types';
import {
  buildStatusByHour,
  extractBusyHours,
  hourlyPrice,
  hoursToRanges,
  toLocalDateString,
} from '../../utils';

export default function VenueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const { venues, courts, loadAvailability } = useCatalog();
  const venue = venues.find((item) => String(item.id) === id);
  const venueCourts = courts.filter((item) => item.venueId === venue?.id && item.active);
  const [date, setDate] = useState<string>(() => toLocalDateString());
  const [courtId, setCourtId] = useState<string | undefined>(undefined);
  const [selected, setSelected] = useState<number[]>([]);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const activeCourtId = courtId ?? venueCourts[0]?.id;

  useEffect(() => {
    if (!activeCourtId || !date) return undefined;
    let active = true;
    const refresh = () =>
      loadAvailability(activeCourtId, date)
        .then((next) => {
          if (!active) return;
          setAvailability(next);
          const busyHours = extractBusyHours(next.busy);
          setSelected((current) => current.filter((hour) => !busyHours.includes(hour)));
        })
        .catch(() => {
          if (active) setAvailability(null);
        });
    const onFocus = () => refresh();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    refresh();
    const interval = window.setInterval(refresh, AVAILABILITY_POLL_INTERVAL_MS);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [activeCourtId, date, loadAvailability]);

  if (!venue) return <ErrorState text="Không tìm thấy venue này." />;

  const court = venueCourts.find((item) => item.id === activeCourtId);
  const priceOf = (hour: number): number => (court ? hourlyPrice(court, hour) : venue.price || 0);
  const hours = [...selected].sort((a, b) => a - b);
  const ranges = hoursToRanges(hours);
  const total = hours.reduce((sum, hour) => sum + priceOf(hour), 0);
  const toggle = (hour: number) =>
    setSelected((current) =>
      current.includes(hour) ? current.filter((item) => item !== hour) : [...current, hour],
    );
  const statusByHour = buildStatusByHour(availability?.busy);
  const taken = Object.keys(statusByHour).map(Number);

  const submitBooking = async (): Promise<void> => {
    if (!activeCourtId || !court || hours.length === 0) return;
    const latest = await loadAvailability(activeCourtId, date).catch(() => null);
    if (!latest) {
      toast('Không thể kiểm tra trạng thái sân. Vui lòng thử lại.');
      return;
    }
    const busyHours = extractBusyHours(latest.busy);
    setAvailability(latest);
    if (hours.some((hour) => busyHours.includes(hour))) {
      setSelected((current) => current.filter((hour) => !busyHours.includes(hour)));
      toast('Một hoặc nhiều khung giờ vừa được người khác giữ. Vui lòng chọn lại.');
      return;
    }
    const confirmState: BookingConfirmState = {
      venue: venue.name,
      venueId: venue.id,
      court: court.name,
      courtId: court.id,
      date,
      from: hours[0],
      to: hours[hours.length - 1] + 1,
      ranges,
      total,
    };
    navigate('/bookings/new/confirm', { state: confirmState });
  };

  return (
    <div className="wrap cols">
      <div>
        <VenueInfo venue={venue} />
        <PriceTable venue={venue} court={court} />
        <div className="row sp" style={{ marginBottom: 12 }}>
          <h3>Chọn ngày và sân</h3>
          <DatePicker
            value={date}
            onChange={(value) => {
              setDate(value);
              setSelected([]);
            }}
          />
        </div>
        <CourtList
          courts={venueCourts}
          value={activeCourtId}
          onChange={(nextCourtId) => {
            setCourtId(nextCourtId);
            setSelected([]);
          }}
        />
        <div className="card" style={{ marginTop: 12 }}>
          <SlotGrid
            taken={taken}
            statusByHour={statusByHour}
            selected={selected}
            priceOf={priceOf}
            onToggle={toggle}
          />
          <div className="slot-legend" aria-label="Chú thích trạng thái khung giờ">
            <span>
              <i className="slot-legend-dot slot-legend-confirmed" />
              Đã đặt
            </span>
            <span>
              <i className="slot-legend-dot slot-legend-held" />
              Đang giữ
            </span>
          </div>
        </div>
      </div>
      <SelectedSlotSummary court={court} hours={hours} total={total} onSubmit={submitBooking} />
    </div>
  );
}
