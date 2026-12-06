import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingRepository } from './repositories/booking.repository';
import { BookingStatus } from '../../common/enums/booking-status.enum';
import { Role } from '../../common/enums/role.enum';
import { User } from '../users/entities/user.entity';
import { Booking } from './entities/booking.entity';
import { Court } from '../courts/entities/court.entity';
import { BookingPolicy } from './booking.policy';
import { CourtRepository } from '../courts/repositories/court.repository';
import { isCourtVisible } from '../courts/court-visibility';
import { PgError, rethrowAsConflict } from '../../common/utils/db-error';
import {
  APP_TIME_ZONE,
  APP_UTC_OFFSET,
  parseSlot,
} from '../../common/utils/time';
import { quoteCourtPrice, type PriceQuote } from './court-price';
import { assertWithinVenueHours } from '../../common/utils/venue-hours';
import {
  assertBookingCanChangeStatus,
  getStatusTransitionData,
} from './booking-transition';

const HOLD_MINUTES = 10;
const MINUTES_PER_HOUR = 60;
const MILLISECONDS_PER_MINUTE = 60_000;
const CANCELLATION_FREE_HOURS = 24;
const CANCELLATION_PARTIAL_FEE_HOURS = 6;
const PARTIAL_CANCELLATION_FEE_RATE = 0.3;
export interface ReportSummary {
  year: number;
  month: number | null;
  statusCounts: Record<BookingStatus, number>;
  total: number;
  monthly: { month: number; count: number }[] | null;
  revenue: number;
  dailyRevenue: { day: number; revenue: number }[] | null;
  /** Years that have bookings, newest first, always including the current year. */
  years: number[];
}

const CANCELLABLE_STATUSES = new Set<BookingStatus>([
  BookingStatus.HELD,
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
]);

@Injectable()
export class BookingService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly bookingPolicy: BookingPolicy,
    private readonly courtRepository: CourtRepository,
  ) {}

  create(user: User, dto: CreateBookingDto): Promise<Booking> {
    return this.book(user, dto, BookingStatus.PENDING, null);
  }

  hold(user: User, dto: CreateBookingDto): Promise<Booking> {
    return this.book(
      user,
      dto,
      BookingStatus.HELD,
      new Date(Date.now() + HOLD_MINUTES * MILLISECONDS_PER_MINUTE),
    );
  }
  async submitHold(user: User, id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== user.id) {
      throw new ForbiddenException('You cannot submit this booking');
    }
    if (booking.status !== BookingStatus.HELD) {
      throw new BadRequestException(
        `A ${booking.status} booking cannot be submitted`,
      );
    }
    if (booking.expiresAt && booking.expiresAt <= new Date()) {
      throw new BadRequestException(
        'Hold has expired, please select the slot again',
      );
    }
    return this.updateFromStatus(booking, {
      status: BookingStatus.PENDING,
      expiresAt: null,
    });
  }

  private async book(
    user: User,
    dto: CreateBookingDto,
    status: BookingStatus,
    expiresAt: Date | null,
  ): Promise<Booking> {
    if (!this.bookingPolicy.canCreate(user)) {
      throw new ForbiddenException('You cannot create a booking');
    }
    const { startAt, endAt } = parseSlot(dto.startAt, dto.endAt);
    if (startAt <= new Date())
      throw new BadRequestException('startAt must be in the future');

    const court = await this.getActiveCourt(dto.courtId);
    assertWithinVenueHours(startAt, endAt, court.venue);
    const quantity = dto.quantity ?? 1;
    const price = this.price(court, startAt, endAt, quantity);
    return this.saveOrConflict(() =>
      this.bookingRepository.createOnCourt({
        courtId: court.id,
        userId: user.id,
        startAt,
        endAt,
        quantity,
        ...price,
        note: dto.note?.trim() || null,
        status,
        expiresAt,
      }),
    );
  }

  private async getActiveCourt(courtId: string): Promise<Court> {
    const court = await this.courtRepository.findById(courtId);
    if (!court || !isCourtVisible(court)) {
      throw new BadRequestException('Court does not exist or is not active');
    }
    return court;
  }

  /** Price preview for a slot, the same numbers a booking would store. */
  async quote(
    courtId: string,
    start: string,
    end: string,
  ): Promise<PriceQuote & { courtId: string }> {
    const court = await this.getActiveCourt(courtId);
    const { startAt, endAt } = parseSlot(start, end);
    return { courtId, ...quoteCourtPrice(court, startAt, endAt) };
  }

  /** Snapshot of the price at booking time, from the court's base price and peak window. */
  private price(
    court: Court,
    startAt: Date,
    endAt: Date,
    quantity: number,
  ): { unitPrice: string; totalPrice: string } {
    const quote = quoteCourtPrice(court, startAt, endAt);
    return {
      unitPrice: quote.unitPrice.toFixed(2),
      totalPrice: (quote.totalPrice * quantity).toFixed(2),
    };
  }

  private async saveOrConflict<T>(save: () => Promise<T>): Promise<T> {
    try {
      return await save();
    } catch (error) {
      rethrowAsConflict(
        error,
        PgError.EXCLUSION,
        'This court is already booked for that time',
      );
    }
  }

  async availability(
    courtId: string,
    date: string,
  ): Promise<{
    courtId: string;
    date: string;
    openTime: string;
    closeTime: string;
    busy: Pick<Booking, 'startAt' | 'endAt' | 'status'>[];
  }> {
    const court = await this.getActiveCourt(courtId);
    await this.bookingRepository.expireStaleHolds(courtId);
    const from = new Date(`${date}T00:00:00${APP_UTC_OFFSET}`);
    const to = new Date(from.getTime() + 86_400_000);
    const busy = await this.bookingRepository.findBusy(courtId, from, to);
    return {
      courtId,
      date,
      openTime: court.venue.openTime,
      closeTime: court.venue.closeTime,
      busy,
    };
  }

  reportByStatus(user: User): ReturnType<BookingRepository['countByStatus']> {
    this.assertCanViewReports(user);
    return this.bookingRepository.countByStatus();
  }

  reportByMonth(
    user: User,
    year: number,
  ): ReturnType<BookingRepository['countByMonth']> {
    this.assertCanViewReports(user);
    return this.bookingRepository.countByMonth(year, APP_TIME_ZONE);
  }

  /** Booking counts by status, bookings per month (year view), revenue and revenue per day (month view). */
  async reportSummary(
    user: User,
    year: number,
    month?: number,
  ): Promise<ReportSummary> {
    this.assertCanViewReports(user);
    const raw = await this.bookingRepository.reportSummary(
      year,
      month ?? null,
      APP_TIME_ZONE,
    );
    const statusCounts = Object.fromEntries(
      Object.values(BookingStatus).map((status) => [status, 0]),
    ) as Record<BookingStatus, number>;
    for (const row of raw.statusCounts) statusCounts[row.status] = row.count;

    const byMonth = new Map(raw.monthly.map((row) => [row.month, row.count]));
    const byDay = new Map(
      raw.dailyRevenue.map((row) => [row.day, Number(row.revenue)]),
    );
    const daysInMonth = month
      ? new Date(Date.UTC(year, month, 0)).getUTCDate()
      : 0;
    const thisYear = new Date().getFullYear();

    return {
      year,
      month: month ?? null,
      statusCounts,
      total: raw.statusCounts.reduce((sum, row) => sum + row.count, 0),
      monthly: month
        ? null
        : Array.from({ length: 12 }, (_, i) => ({
            month: i + 1,
            count: byMonth.get(i + 1) ?? 0,
          })),
      revenue: Number(raw.revenue),
      dailyRevenue: month
        ? Array.from({ length: daysInMonth }, (_, i) => ({
            day: i + 1,
            revenue: byDay.get(i + 1) ?? 0,
          }))
        : null,
      years: Array.from(
        {
          length: thisYear - Math.min(raw.firstYear ?? thisYear, thisYear) + 1,
        },
        (_, i) => thisYear - i,
      ),
    };
  }

  private assertCanViewReports(user: User): void {
    if (!this.bookingPolicy.canViewReports(user)) {
      throw new ForbiddenException('Only staff or admin can view reports');
    }
  }

  findAll(user: User): Promise<Booking[]> {
    if (this.bookingPolicy.canViewReports(user)) {
      return this.bookingRepository.findAll();
    }
    return this.bookingRepository.findByUserId(user.id);
  }

  findAllForManagement(user: User): Promise<Booking[]> {
    this.assertCanViewReports(user);
    return this.bookingRepository.findAll();
  }

  async findOne(user: User, id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (!this.bookingPolicy.canView(user, booking)) {
      throw new ForbiddenException('You cannot view this booking');
    }
    return booking;
  }

  async update(
    user: User,
    id: string,
    updateBookingDto: UpdateBookingDto,
  ): Promise<Booking> {
    if (user.role !== Role.ADMIN) {
      throw new ForbiddenException('Only an admin can update a booking');
    }
    if (updateBookingDto.status === BookingStatus.CANCELLED) {
      throw new BadRequestException(
        'Use the cancel endpoint to apply the cancellation policy',
      );
    }
    const current = await this.findOne(user, id);
    const data: Partial<Booking> = {};

    const { startAt, endAt } = parseSlot(
      updateBookingDto.startAt ?? current.startAt.toISOString(),
      updateBookingDto.endAt ?? current.endAt.toISOString(),
    );
    data.startAt = startAt;
    data.endAt = endAt;
    if (updateBookingDto.status !== undefined) {
      assertBookingCanChangeStatus(current.status, updateBookingDto.status);
      Object.assign(
        data,
        getStatusTransitionData(updateBookingDto.status, new Date()),
      );
    }
    const court =
      updateBookingDto.courtId && updateBookingDto.courtId !== current.courtId
        ? await this.getActiveCourt(updateBookingDto.courtId)
        : current.court;
    if (court.id !== current.courtId) data.courtId = court.id;
    assertWithinVenueHours(startAt, endAt, court.venue);
    Object.assign(
      data,
      this.price(
        court,
        startAt,
        endAt,
        updateBookingDto.quantity ?? current.quantity,
      ),
    );
    if (updateBookingDto.note !== undefined) {
      data.note = updateBookingDto.note?.trim() || null;
    }
    if (updateBookingDto.confirmedAt !== undefined) {
      data.confirmedAt = updateBookingDto.confirmedAt
        ? new Date(updateBookingDto.confirmedAt)
        : null;
    }
    if (updateBookingDto.cancelledAt !== undefined) {
      data.cancelledAt = updateBookingDto.cancelledAt
        ? new Date(updateBookingDto.cancelledAt)
        : null;
    }
    if (updateBookingDto.rejectionReason !== undefined) {
      data.rejectionReason = updateBookingDto.rejectionReason?.trim() || null;
    }
    const updated = await this.saveOrConflict(() =>
      this.updateBooking(id, court.id, data),
    );
    if (!updated) throw new NotFoundException('Booking not found');
    return updated;
  }

  async remove(user: User, id: string): Promise<{ message: string }> {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (!this.bookingPolicy.canDelete(user)) {
      throw new ForbiddenException('Only an admin can delete a booking');
    }
    await this.bookingRepository.remove(id);
    return { message: 'Booking deleted successfully' };
  }

  async cancel(user: User, id: string, reason?: string): Promise<Booking> {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (!this.bookingPolicy.canCancel(user, booking)) {
      throw new ForbiddenException('You can only cancel an allowed booking');
    }
    if (!CANCELLABLE_STATUSES.has(booking.status)) {
      throw new BadRequestException(
        `A ${booking.status} booking cannot be cancelled`,
      );
    }

    const now = new Date();
    const checkInAt = new Date(booking.startAt);
    if (checkInAt <= now) {
      throw new BadRequestException(
        'Booking cannot be cancelled after check-in time',
      );
    }

    const hoursUntilCheckIn =
      (checkInAt.getTime() - now.getTime()) /
      (MINUTES_PER_HOUR * MILLISECONDS_PER_MINUTE);
    // The fee applies when the owner cancels their own booking (any role);
    // staff or admin cancelling someone else's booking is the venue's call, so it is free.
    const feeRate =
      booking.userId !== user.id
        ? 0
        : hoursUntilCheckIn >= CANCELLATION_FREE_HOURS
          ? 0
          : hoursUntilCheckIn >= CANCELLATION_PARTIAL_FEE_HOURS
            ? PARTIAL_CANCELLATION_FEE_RATE
            : 1;
    const cancellationFee = (Number(booking.totalPrice) * feeRate).toFixed(2);

    return this.updateFromStatus(booking, {
      status: BookingStatus.CANCELLED,
      cancelledAt: now,
      cancellationFee,
      cancellationReason: reason?.trim() || null,
      confirmedAt: null,
    });
  }
  async changeStatus(
    user: User,
    id: string,
    status: BookingStatus,
    reason?: string,
  ): Promise<Booking> {
    if (!this.bookingPolicy.canChangeStatus(user)) {
      throw new ForbiddenException('You cannot change booking status');
    }

    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    assertBookingCanChangeStatus(booking.status, status);
    const data = getStatusTransitionData(status, new Date(), reason);
    return this.updateFromStatus(booking, data);
  }

  /** Applies `data` only if the booking still has the status it was read with, else 409. */
  private async updateFromStatus(
    booking: Booking,
    data: Partial<Booking>,
  ): Promise<Booking> {
    const updated = await this.bookingRepository.updateInCourtTransaction(
      booking.id,
      booking.courtId,
      data,
      booking.status,
    );
    if (!updated) {
      throw new ConflictException(
        'Booking was changed by someone else, please reload',
      );
    }
    return updated;
  }

  private updateBooking(
    id: string,
    courtId: string,
    data: Partial<Booking>,
  ): Promise<Booking | null> {
    if (this.bookingRepository.updateInCourtTransaction) {
      return this.bookingRepository.updateInCourtTransaction(id, courtId, data);
    }
    return this.bookingRepository.update(id, data);
  }
}
