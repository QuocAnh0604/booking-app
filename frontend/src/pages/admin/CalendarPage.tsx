import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CourtTimeGrid, DatePicker, VenueCalendarList } from '../../components/booking';
import { useBookings } from '../../context/BookingContext';
import { useCatalog } from '../../context/CatalogContext';
import type { BookingStatus, CalendarCell } from '../../types';
import { BOOKING_STATUS_CONFIG } from '../../constants';
import { toLocalDateString } from '../../utils';
import './calendar.css';

const LIVE = new Set<BookingStatus>(['HELD', 'PENDING', 'CONFIRMED']);

// Same colours as the status badges in booking management.
const LEGEND: readonly { status: BookingStatus; text: string }[] = [
  { status: 'PENDING', text: 'Chờ duyệt' },
  { status: 'CONFIRMED', text: 'Đã xác nhận' },
  { status: 'HELD', text: 'Đang giữ chỗ' },
  { status: 'CANCELLED', text: 'Huỷ / từ chối / hết hạn' },
];

export default function CalendarPage() {
  const [date, setDate] = useState<string>(() => toLocalDateString());
  const [searchParams] = useSearchParams();
  const { courts, venues } = useCatalog();
  const { bookings } = useBookings();
  const venueId = searchParams.get('venueId');
  const selectedVenue = venues.find((venue) => String(venue.id) === venueId);
  const visibleCourts = selectedVenue
    ? courts.filter((court) => court.venueId === selectedVenue.id)
    : courts;

  const cells = useMemo<Record<string, CalendarCell>>(
    () =>
      Object.fromEntries(
        bookings
          .filter((booking) => booking.date === date)
          // Live bookings go last so they win a cell shared with a cancelled / rejected / expired one.
          .sort((a, b) => Number(LIVE.has(a.status)) - Number(LIVE.has(b.status)))
          .flatMap((booking) => {
            const label = booking.customer?.name || BOOKING_STATUS_CONFIG[booking.status].label;
            return Array.from({ length: Math.max(0, booking.to - booking.from) }, (_, index) => [
              `${booking.courtId}-${booking.from + index}`,
              { status: booking.status, label },
            ]);
          }),
      ),
    [bookings, date],
  );

  return (
    <>
      <div className="row sp">
        <h2>Lịch các sân</h2>
        <DatePicker value={date} onChange={setDate} />
      </div>
      <div className="calendar-legend">
        {LEGEND.map(({ status, text }) => (
          <span key={status} className={`legend-item ${BOOKING_STATUS_CONFIG[status].badgeClass}`}>
            <i className="cal-cell legend-swatch" />
            {text}
          </span>
        ))}
      </div>
      <VenueCalendarList venues={venues} selectedVenueId={venueId} />
      <h3 className="calendar-grid-title">
        {selectedVenue ? `Lịch sân · ${selectedVenue.name}` : 'Lịch toàn bộ sân'}
      </h3>
      <CourtTimeGrid courts={visibleCourts} cells={cells} />
    </>
  );
}
