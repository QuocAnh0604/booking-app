import type { BookingRange, BusyBooking } from '../types';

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
