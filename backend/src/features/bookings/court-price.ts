import { APP_UTC_OFFSET_MS } from '../../common/utils/time';
import type { Court } from '../courts/entities/court.entity';

export type PricedCourt = Pick<Court, 'basePrice'> &
  Partial<Pick<Court, 'peakPrice' | 'peakStart' | 'peakEnd'>>;

export interface PriceQuote {
  basePrice: number;
  peakPrice: number | null;
  hours: number;
  peakHours: number;
  unitPrice: number;
  totalPrice: number;
}

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;
const toMinutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Prices [startAt, endAt) on a court: minutes inside the daily peak window
 * [peakStart, peakEnd) (venue time) cost peakPrice per hour, the rest basePrice.
 */
export function quoteCourtPrice(
  court: PricedCourt,
  startAt: Date,
  endAt: Date,
): PriceQuote {
  // Venue wall-clock time encoded as UTC milliseconds, so day boundaries are venue midnights.
  const start = startAt.getTime() + APP_UTC_OFFSET_MS;
  const end = endAt.getTime() + APP_UTC_OFFSET_MS;
  const hasPeak =
    court.peakPrice != null && !!court.peakStart && !!court.peakEnd;

  let peakMs = 0;
  if (hasPeak) {
    const from = toMinutes(court.peakStart!) * MINUTE_MS;
    const to = toMinutes(court.peakEnd!) * MINUTE_MS;
    for (
      let day = Math.floor(start / DAY_MS) * DAY_MS;
      day < end;
      day += DAY_MS
    ) {
      peakMs += Math.max(
        0,
        Math.min(end, day + to) - Math.max(start, day + from),
      );
    }
  }

  const hours = (end - start) / HOUR_MS;
  const peakHours = peakMs / HOUR_MS;
  const total =
    court.basePrice * (hours - peakHours) +
    (hasPeak ? court.peakPrice! * peakHours : 0);
  return {
    basePrice: court.basePrice,
    peakPrice: hasPeak ? court.peakPrice! : null,
    hours,
    peakHours,
    unitPrice: round2(total / hours),
    totalPrice: round2(total),
  };
}
