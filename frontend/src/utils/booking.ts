import {
  CANCELLATION_FREE_HOURS,
  CANCELLATION_PARTIAL_FEE_HOURS,
  PARTIAL_CANCELLATION_FEE_RATE,
} from '../constants/booking';
import type { BookingRange, BusyBooking, Court, CourtView } from '../types';

export function extractBusyHours(busy: readonly BusyBooking[] | undefined): number[] {
  if (!busy?.length) return [];
  return busy.flatMap((slot) => {
    const from = new Date(slot.startAt).getHours();
    const to = new Date(slot.endAt).getHours();
    return Array.from({ length: Math.max(0, to - from) }, (_, index) => from + index);
  });
}

export function buildStatusByHour(busy: readonly BusyBooking[] | undefined): Record<number, string> {
  if (!busy?.length) return {};
  return busy.reduce<Record<number, string>>((result, slot) => {
    const from = new Date(slot.startAt).getHours();
    const to = new Date(slot.endAt).getHours();
    for (let hour = from; hour < to; hour += 1) {
      result[hour] = slot.status;
    }
    return result;
  }, {});
}

export function hoursToRanges(hours: readonly number[]): BookingRange[] {
  return [...hours]
    .sort((a, b) => a - b)
    .reduce<Array<{ from: number; to: number }>>((acc, hour) => {
      const last = acc[acc.length - 1];
      // Nối các giờ liên tiếp thành một khoảng [from, to)
      if (last && last.to === hour) {
        last.to = hour + 1;
      } else {
        acc.push({ from: hour, to: hour + 1 });
      }
      return acc;
    }, []);
}

export function computeRangesDurationHours(
  ranges: readonly BookingRange[] | undefined,
  fallbackFrom: number,
  fallbackTo: number,
): number {
  if (ranges?.length) {
    return ranges.reduce((total, range) => total + (range.to - range.from), 0);
  }
  return fallbackTo - fallbackFrom;
}

/**
 * Price of the slot hour:00–hour+1:00 on a court, peak price inside [peakStart, peakEnd).
 * shortcut: judges the whole hour by its start, so a peak edge at :30 is approximate here; the
 * backend quote splits by minute and is what the booking stores.
 */
export function hourlyPrice(
  court: Pick<Court, 'basePrice' | 'peakPrice' | 'peakStart' | 'peakEnd'>,
  hour: number,
): number {
  const time = `${String(hour).padStart(2, '0')}:00`;
  const inPeak =
    court.peakPrice != null &&
    !!court.peakStart &&
    !!court.peakEnd &&
    time >= court.peakStart.slice(0, 5) &&
    time < court.peakEnd.slice(0, 5);
  return inPeak ? (court.peakPrice as number) : court.basePrice;
}

/** Fee the owner would pay to cancel now: 0% from 24 h before start, 30% from 6 h, else 100%. */
export function estimateCancellationFee(
  totalPrice: number,
  startAt: string,
  now: Date = new Date(),
): { rate: number; fee: number } {
  const hoursLeft = (new Date(startAt).getTime() - now.getTime()) / 3_600_000;
  const rate =
    hoursLeft >= CANCELLATION_FREE_HOURS
      ? 0
      : hoursLeft >= CANCELLATION_PARTIAL_FEE_HOURS
        ? PARTIAL_CANCELLATION_FEE_RATE
        : 1;
  return { rate, fee: Math.round(totalPrice * rate) };
}

/** Why a court that is itself shown is still hidden from customers, or null. */
export const courtHiddenBy = (court: CourtView): string | null =>
  court.active && !court.visible ? 'khu vực / nhà cung cấp' : null;
