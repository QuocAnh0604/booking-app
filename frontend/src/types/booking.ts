import type { CourtVenueSummary } from './court';

export type BookingStatus =
  | 'HELD'
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface BookingCourtSummary {
  readonly id?: string;
  readonly name: string;
  readonly venue?: CourtVenueSummary;
}

export interface BookingUserSummary {
  readonly id?: string;
  readonly fullName?: string;
  readonly name?: string;
  readonly email?: string;
  readonly phone?: string;
}

export interface BookingCustomerSummary {
  readonly name: string;
  readonly email?: string;
  readonly phone?: string;
}

export interface BookingRange {
  readonly from: number;
  readonly to: number;
}

export interface Booking {
  readonly id: string;
  readonly userId: string;
  readonly courtId: string;
  readonly startAt: string;
  readonly endAt: string;
  readonly quantity: number;
  readonly unitPrice: string;
  readonly totalPrice: string;
  readonly expiresAt: string | null;
  readonly status: BookingStatus;
  readonly note: string | null;
  readonly cancellationFee: string | null;
  readonly cancelledAt: string | null;
  readonly confirmedAt: string | null;
  readonly rejectedAt: string | null;
  readonly rejectionReason: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly court?: BookingCourtSummary;
  readonly user?: BookingUserSummary;
}

export interface BookingInput {
  readonly courtId: string;
  readonly startAt: string;
  readonly endAt: string;
  readonly quantity?: number;
  readonly note?: string;
}

export interface UpdateBookingInput extends Partial<BookingInput> {
  readonly status?: BookingStatus;
  readonly confirmedAt?: string | null;
  readonly cancelledAt?: string | null;
  readonly reason?: string;
}

export interface BookingPriceQuote {
  readonly basePrice: number;
  readonly hours: number;
  readonly unitPrice: number;
  readonly totalPrice: number;
  readonly appliedRules: readonly string[];
}

export interface StatusReport {
  readonly status: BookingStatus;
  readonly count: number;
}

export interface MonthlyReport {
  readonly month: string;
  readonly count: number;
}

export interface BookingView extends Omit<Booking, 'court'> {
  readonly venue: string;
  readonly court: string;
  readonly date: string;
  readonly from: number;
  readonly to: number;
  readonly total: number;
  readonly reason: string;
  readonly customer?: BookingCustomerSummary;
  readonly ranges?: readonly BookingRange[];
}

export interface HoldBookingInput {
  readonly courtId: string;
  readonly date: string;
  readonly from: number;
  readonly to: number;
  readonly note?: string;
}

export interface BookingConfirmState {
  readonly venue: string;
  readonly venueId: string;
  readonly court: string;
  readonly courtId: string;
  readonly date: string;
  readonly from: number;
  readonly to: number;
  readonly ranges: readonly BookingRange[];
  readonly total: number;
}

export type CalendarCellType = 'booked' | 'hold' | 'block';

export interface CalendarCell {
  readonly type: CalendarCellType;
  readonly label: string;
}
