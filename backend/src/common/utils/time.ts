import { BadRequestException } from '@nestjs/common';

// Days, months and pricing hours are counted in the venues' zone (Vietnam, no DST).
export const APP_TIME_ZONE = 'Asia/Ho_Chi_Minh';
export const APP_UTC_OFFSET = '+07:00';
export const APP_UTC_OFFSET_MS = 7 * 3_600_000;

const HAS_OFFSET = /(Z|[+-]\d{2}:?\d{2})$/i;

/** Parses a [startAt, endAt) slot; both must carry a zone and end after start. */
export function parseSlot(start: string, end: string) {
  // Without an offset, new Date() reads the time in the server's zone and books the wrong hour.
  if (!HAS_OFFSET.test(start) || !HAS_OFFSET.test(end)) {
    throw new BadRequestException(
      'startAt and endAt must include a time zone (Z or +07:00)',
    );
  }
  const startAt = new Date(start);
  const endAt = new Date(end);
  if (isNaN(startAt.getTime()) || isNaN(endAt.getTime())) {
    throw new BadRequestException('startAt and endAt must be valid dates');
  }
  if (endAt <= startAt)
    throw new BadRequestException('endAt must be later than startAt');
  return { startAt, endAt };
}
