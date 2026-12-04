import type { BookingRange } from '../types';

export function formatCurrency(amount: number | string | null | undefined): string {
  return `${Number(amount || 0).toLocaleString('vi-VN')}đ`;
}

export function formatPriceInThousands(amount: number): string {
  return `${Math.round(amount / 1000)}k`;
}

export function formatCountdown(totalSeconds: number): string {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, '0');
  const seconds = String(safeSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function formatTimeRange(from: number, to: number): string {
  return `${from}:00 – ${to}:00`;
}

export function formatBookingRanges(
  ranges: readonly BookingRange[] | undefined,
  fallbackFrom: number,
  fallbackTo: number,
): string {
  if (ranges?.length) {
    return ranges.map((range) => formatTimeRange(range.from, range.to)).join(', ');
  }
  return formatTimeRange(fallbackFrom, fallbackTo);
}
