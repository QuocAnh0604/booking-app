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
  readonly cancellationReason: string | null;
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
  readonly courtId: string;
  readonly basePrice: number;
  readonly peakPrice: number | null;
  readonly hours: number;
  readonly peakHours: number;
  readonly unitPrice: number;
  readonly totalPrice: number;
}

/** GET /bookings/reports/summary: one year, or one month of it (by play date, Vietnam time). */
export interface ReportSummary {
  readonly year: number;
  readonly month: number | null;
  readonly statusCounts: Readonly<Record<BookingStatus, number>>;
  readonly total: number;
  /** 12 entries in the year view, null in the month view. */
  readonly monthly: readonly { readonly month: number; readonly count: number }[] | null;
  /** Sum of totalPrice of CONFIRMED bookings in the period. */
  readonly revenue: number;
  /** One entry per day in the month view, null in the year view. */
  readonly dailyRevenue: readonly { readonly day: number; readonly revenue: number }[] | null;
  /** Years with bookings, newest first, always including the current year. */
  readonly years: readonly number[];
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

export interface CalendarCell {
  /** Coloured like the status badge in booking management. */
  readonly status: BookingStatus;
  readonly label: string;
}
