import { APP_UTC_OFFSET_MS } from '../../common/utils/time';

export interface PriceRule {
  name: string;
  surchargePercent: number;
  daysOfWeek: number[] | null; // 0 = Sunday … 6 = Saturday, venue time
  startTime: string | null; // 'HH:MM[:SS]', venue time; start > end wraps past midnight
  endTime: string | null;
  validFrom: string | null; // 'YYYY-MM-DD', inclusive
  validTo: string | null;
}

export interface PriceQuote {
  basePrice: number;
  hours: number;
  unitPrice: number;
  totalPrice: number;
  appliedRules: string[];
}

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const toMinutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const round2 = (n: number) => Math.round(n * 100) / 100;

/** `localMs` is venue wall-clock time encoded as UTC milliseconds. */
function applies(rule: PriceRule, localMs: number): boolean {
  const at = new Date(localMs);
  const date = at.toISOString().slice(0, 10);
  if (rule.validFrom && date < rule.validFrom) return false;
  if (rule.validTo && date > rule.validTo) return false;
  if (rule.daysOfWeek?.length && !rule.daysOfWeek.includes(at.getUTCDay()))
    return false;
  if (!rule.startTime || !rule.endTime) return true;
  const minute =
    at.getUTCHours() * 60 + at.getUTCMinutes() + at.getUTCSeconds() / 60;
  const from = toMinutes(rule.startTime);
  const to = toMinutes(rule.endTime);
  return from < to
    ? minute >= from && minute < to
    : minute >= from || minute < to;
}

/**
 * Prices [startAt, endAt) at `basePrice` per hour. Active rules add their percent together
 * (evening +50 and weekend +30 → +80%). The slot is cut at every midnight and rule edge, so
 * each piece is priced by the rules that hold for the whole piece.
 */
export function quotePrice(
  basePrice: number,
  rules: PriceRule[],
  startAt: Date,
  endAt: Date,
): PriceQuote {
  const start = startAt.getTime() + APP_UTC_OFFSET_MS;
  const end = endAt.getTime() + APP_UTC_OFFSET_MS;
  const cuts = new Set([start, end]);
  for (
    let day = Math.floor(start / DAY_MS) * DAY_MS;
    day < end;
    day += DAY_MS
  ) {
    cuts.add(day);
    for (const rule of rules)
      for (const time of [rule.startTime, rule.endTime])
        if (time) cuts.add(day + toMinutes(time) * 60_000);
  }
  const points = [...cuts]
    .filter((t) => t >= start && t <= end)
    .sort((a, b) => a - b);

  let total = 0;
  const applied = new Set<string>();
  for (let i = 0; i < points.length - 1; i++) {
    const active = rules.filter((r) =>
      applies(r, (points[i] + points[i + 1]) / 2),
    );
    active.forEach((r) => applied.add(r.name));
    const percent = active.reduce((sum, r) => sum + r.surchargePercent, 0);
    total +=
      basePrice *
      Math.max(0, 1 + percent / 100) *
      ((points[i + 1] - points[i]) / HOUR_MS);
  }
  const hours = (end - start) / HOUR_MS;
  return {
    basePrice,
    hours,
    unitPrice: round2(total / hours),
    totalPrice: round2(total),
    appliedRules: [...applied],
  };
}
