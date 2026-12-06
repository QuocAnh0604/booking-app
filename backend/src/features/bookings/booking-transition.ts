import { BadRequestException } from '@nestjs/common';
import { BookingStatus } from '../../common/enums/booking-status.enum';
import type { Booking } from './entities/booking.entity';

const TRANSITIONABLE_STATUSES = new Set<BookingStatus>([
  BookingStatus.HELD,
  BookingStatus.PENDING,
]);

export function assertBookingCanChangeStatus(
  current: BookingStatus,
  next: BookingStatus,
): void {
  if (!TRANSITIONABLE_STATUSES.has(current)) {
    throw new BadRequestException(`A ${current} booking cannot be changed`);
  }

  if (next !== BookingStatus.CONFIRMED && next !== BookingStatus.REJECTED) {
    throw new BadRequestException(
      'Only CONFIRMED or REJECTED status is allowed here',
    );
  }
}

export function getStatusTransitionData(
  status: BookingStatus,
  now: Date,
  reason?: string,
): Partial<Booking> {
  switch (status) {
    case BookingStatus.CONFIRMED:
      return {
        status,
        confirmedAt: now,
        cancelledAt: null,
        rejectedAt: null,
        rejectionReason: null,
      };
    case BookingStatus.REJECTED:
      return {
        status,
        rejectedAt: now,
        rejectionReason: reason?.trim() || null,
        confirmedAt: null,
        cancelledAt: null,
      };
    default:
      throw new BadRequestException(
        'Only CONFIRMED or REJECTED status is allowed here',
      );
  }
}
