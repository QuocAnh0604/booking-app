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
import { BookingPolicy } from './booking.policy';
import { CourtRepository } from '../courts/repositories/court.repository';
import { CourtStatus } from '../courts/entities/court.entity';
import { PgError, rethrowAsConflict } from '../../common/utils/db-error';
import {
  APP_TIME_ZONE,
  APP_UTC_OFFSET,
  parseSlot,
} from '../../common/utils/time';
import { PricingRuleService } from '../pricing-rules/pricing-rule.service';
import { assertWithinVenueHours } from '../../common/utils/venue-hours';

const HOLD_MINUTES = 15;

@Injectable()
export class BookingService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly bookingPolicy: BookingPolicy,
    private readonly courtRepository: CourtRepository,
    private readonly pricing: PricingRuleService,
  ) {}

  create(user: User, dto: CreateBookingDto) {
    return this.book(user, dto, BookingStatus.PENDING, null);
  }

  hold(user: User, dto: CreateBookingDto) {
    return this.book(
      user,
      dto,
      BookingStatus.HELD,
      new Date(Date.now() + HOLD_MINUTES * 60_000),
    );
  }

  private async book(
    user: User,
    dto: CreateBookingDto,
    status: BookingStatus,
    expiresAt: Date | null,
  ) {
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

  private async getActiveCourt(courtId: string) {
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
  ) {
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

  async availability(courtId: string, date: string) {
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

  reportByStatus(user: User) {
    this.assertCanViewReports(user);
    return this.bookingRepository.countByStatus();
  }

  reportByMonth(user: User, year: number) {
    this.assertCanViewReports(user);
    return this.bookingRepository.countByMonth(year, APP_TIME_ZONE);
  }

  private assertCanViewReports(user: User) {
    if (!this.bookingPolicy.canViewReports(user)) {
      throw new ForbiddenException('Only staff or admin can view reports');
    }
  }

  findAll(user: User) {
    if (user.role === Role.CUSTOMER)
      return this.bookingRepository.findByUserId(user.id);
    return this.bookingRepository.findAll();
  }

  async findOne(user: User, id: string) {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (!this.bookingPolicy.canView(user, booking)) {
      throw new ForbiddenException('You cannot view this booking');
    }
    return booking;
  }

  async update(user: User, id: string, updateBookingDto: UpdateBookingDto) {
    if (user.role !== Role.ADMIN) {
      throw new ForbiddenException('Only an admin can update a booking');
    }
    if (updateBookingDto.status === BookingStatus.CANCELLED) {
      throw new BadRequestException(
        'Use the cancel endpoint to apply the cancellation policy',
      );
    }
    const current = await this.findOne(user, id);
    const data = { ...updateBookingDto } as Record<string, unknown>;

    const { startAt, endAt } = parseSlot(
      updateBookingDto.startAt ?? current.startAt.toISOString(),
      updateBookingDto.endAt ?? current.endAt.toISOString(),
    );
    data.startAt = startAt;
    data.endAt = endAt;
    const court =
      updateBookingDto.courtId && updateBookingDto.courtId !== current.courtId
        ? await this.getActiveCourt(updateBookingDto.courtId)
        : current.court;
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
    if (updateBookingDto.note !== undefined)
      data.note = updateBookingDto.note?.trim() || null;
    if (
      updateBookingDto.status === BookingStatus.CONFIRMED &&
      updateBookingDto.confirmedAt === undefined
    ) {
      data.confirmedAt = new Date();
      data.cancelledAt = null;
    }
    const updated = await this.saveOrConflict(() =>
      this.bookingRepository.update(id, data),
    );
    if (!updated) throw new NotFoundException('Booking not found');
    return updated;
  }

  async remove(user: User, id: string) {
    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (!this.bookingPolicy.canDelete(user)) {
      throw new ForbiddenException('Only an admin can delete a booking');
    }
    await this.bookingRepository.remove(id);
    return { message: 'Booking deleted successfully' };
  }

  async cancel(user: User, id: string) {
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
      (checkInAt.getTime() - now.getTime()) / 3_600_000;
    const feeRate =
      hoursUntilCheckIn >= 24 ? 0 : hoursUntilCheckIn >= 6 ? 0.3 : 1;
    const cancellationFee = (Number(booking.totalPrice) * feeRate).toFixed(2);

    const updated = await this.bookingRepository.update(id, {
      status: BookingStatus.CANCELLED,
      cancelledAt: now,
      cancellationFee,
      confirmedAt: null,
    });
    if (!updated) throw new NotFoundException('Booking not found');
    return updated;
  }
  async changeStatus(user: User, id: string, status: BookingStatus) {
    if (!this.bookingPolicy.canChangeStatus(user)) {
      throw new ForbiddenException('You cannot change booking status');
    }

    const booking = await this.bookingRepository.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (
      booking.status !== BookingStatus.PENDING &&
      booking.status !== BookingStatus.HELD
    ) {
      throw new BadRequestException(
        `A ${booking.status} booking cannot be changed`,
      );
    }

    const data: Partial<Booking> = { status };

    switch (status) {
      case BookingStatus.CONFIRMED:
        data.confirmedAt = new Date();
        data.cancelledAt = null;
        data.rejectedAt = null;
        data.rejectionReason = null;
        break;
      case BookingStatus.REJECTED:
        data.rejectedAt = new Date();
        data.confirmedAt = null;
        data.cancelledAt = null;
        break;
      default:
        throw new BadRequestException(
          'Only CONFIRMED or REJECTED status is allowed here',
        );
    }

    return this.bookingRepository.update(id, data);
  }
}
