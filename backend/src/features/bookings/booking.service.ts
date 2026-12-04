import {
  BadRequestException,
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
import { Court, CourtStatus } from '../courts/entities/court.entity';
import { BookingPolicy } from './booking.policy';
import { CourtRepository } from '../courts/repositories/court.repository';
import { PgError, rethrowAsConflict } from '../../common/utils/db-error';
import {
  APP_TIME_ZONE,
  APP_UTC_OFFSET,
  parseSlot,
} from '../../common/utils/time';
import { PricingRuleService } from '../pricing-rules/pricing-rule.service';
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

@Injectable()
export class BookingService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly bookingPolicy: BookingPolicy,
    private readonly courtRepository: CourtRepository,
    private readonly pricing: PricingRuleService,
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
    const updated = await this.updateBooking(id, booking.courtId, {
      status: BookingStatus.PENDING,
      expiresAt: null,
    });
    if (!updated) throw new NotFoundException('Booking not found');
    return updated;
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
    const price = await this.price(court, startAt, endAt, quantity);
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
    if (!court || court.status !== CourtStatus.ACTIVE) {
      throw new BadRequestException('Court does not exist or is not active');
    }
    return court;
  }

  /** Snapshot of the price at booking time, from the court's active pricing rules. */
  private async price(
    court: { id: string; basePrice: number },
    startAt: Date,
    endAt: Date,
    quantity: number,
  ): Promise<{ unitPrice: string; totalPrice: string }> {
    const quote = await this.pricing.quoteFor(
      court.id,
      court.basePrice,
      startAt,
      endAt,
    );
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
      await this.price(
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

  async cancel(user: User, id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (!this.bookingPolicy.canCancel(user, booking)) {
      throw new ForbiddenException('You can only cancel an allowed booking');
    }
    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }
    if (booking.status === BookingStatus.REJECTED) {
      throw new BadRequestException('Rejected bookings cannot be cancelled');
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
    const feeRate =
      hoursUntilCheckIn >= CANCELLATION_FREE_HOURS
        ? 0
        : hoursUntilCheckIn >= CANCELLATION_PARTIAL_FEE_HOURS
          ? PARTIAL_CANCELLATION_FEE_RATE
          : 1;
    const cancellationFee = (Number(booking.totalPrice) * feeRate).toFixed(2);

    const updated = await this.updateBooking(id, booking.courtId, {
      status: BookingStatus.CANCELLED,
      cancelledAt: now,
      cancellationFee,
      confirmedAt: null,
    });
    if (!updated) throw new NotFoundException('Booking not found');
    return updated;
  }
  async changeStatus(
    user: User,
    id: string,
    status: BookingStatus,
  ): Promise<Booking> {
    if (!this.bookingPolicy.canChangeStatus(user)) {
      throw new ForbiddenException('You cannot change booking status');
    }

    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    assertBookingCanChangeStatus(booking.status, status);
    const data = getStatusTransitionData(status, new Date());

    const updated = await this.updateBooking(id, booking.courtId, data);
    if (!updated) throw new NotFoundException('Booking not found');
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
