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

/** "Bóng rổ 3x3" -> "bong-ro-3x3", matching the backend slug pattern. */
export const toSlug = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const VND = new Intl.NumberFormat('vi-VN');

/** 1724380000 -> "1.724.380.000 ₫" */
export const formatVnd = (amount: number): string => `${VND.format(Math.round(amount))} ₫`;

/**
 * Full URL for a file the backend serves, e.g. "/uploads/x.png" -> "http://localhost:3000/uploads/x.png".
 * Uploads live outside /api, so the API base is reduced to its origin; absolute URLs pass through.
 */
export function assetUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  const apiBase = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api';
  return new URL(path, new URL(apiBase, window.location.origin)).toString();
}
