import { BOOKING_TIMEZONE_OFFSET } from '../constants';

export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildBookingIsoTimestamp(
  date: string,
  hour: number,
  offset: string = BOOKING_TIMEZONE_OFFSET,
): string {
  return `${date}T${String(hour).padStart(2, '0')}:00:00${offset}`;
}
