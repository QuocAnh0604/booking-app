import { BadRequestException } from '@nestjs/common';
import { APP_TIME_ZONE } from './time';

type VenueHours = { openTime: string; closeTime: string };

function localParts(value: Date): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(value);
  const get = (type: string): string =>
    parts.find((part) => part.type === type)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

function timeMinutes(value: string): number {
  const [hour, minute] = value.slice(0, 5).split(':').map(Number);
  return hour * 60 + minute;
}

export function assertWithinVenueHours(
  startAt: Date,
  endAt: Date,
  hours: VenueHours,
): void {
  const start = localParts(startAt);
  const end = localParts(endAt);
  const open = timeMinutes(hours.openTime);
  const close = timeMinutes(hours.closeTime);

  if (start.date !== end.date) {
    throw new BadRequestException(
      'Booking must start and end on the same venue date',
    );
  }

  const overnight = close <= open;
  const valid = overnight
    ? (start.minutes >= open && end.minutes <= 24 * 60) ||
      (start.minutes >= 0 && end.minutes <= close)
    : start.minutes >= open && end.minutes <= close;

  if (!valid) {
    throw new BadRequestException(
      `Booking must be within venue operating hours (${hours.openTime.slice(0, 5)}-${hours.closeTime.slice(0, 5)})`,
    );
  }
}
