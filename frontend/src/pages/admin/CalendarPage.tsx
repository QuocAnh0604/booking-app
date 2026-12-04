import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CourtTimeGrid, DatePicker, VenueCalendarList } from '../../components/booking';
import { useBookings } from '../../context/BookingContext';
import { useCatalog } from '../../context/CatalogContext';
import type { CalendarCell, CalendarCellType } from '../../types';
import { toLocalDateString } from '../../utils';
import './calendar.css';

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
          .flatMap((booking) => {
            const type: CalendarCellType = booking.status === 'HELD' ? 'hold' : 'booked';
            const label = booking.customer?.name || booking.status;
            return Array.from({ length: Math.max(0, booking.to - booking.from) }, (_, index) => [
              `${booking.courtId}-${booking.from + index}`,
              { type, label },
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
      <p className="mute" style={{ margin: '8px 0 14px' }}>
        Xanh: đã đặt · Vàng: chờ duyệt · Xám: chặn lịch
      </p>
      <VenueCalendarList venues={venues} selectedVenueId={venueId} />
      <h3 className="calendar-grid-title">
        {selectedVenue ? `Lịch sân · ${selectedVenue.name}` : 'Lịch toàn bộ sân'}
      </h3>
      <CourtTimeGrid courts={visibleCourts} cells={cells} />
    </>
  );
}
