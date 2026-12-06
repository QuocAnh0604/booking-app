import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { BookingService } from './booking.service';
import { BookingPolicy } from './booking.policy';
import { BookingStatus } from '../../common/enums/booking-status.enum';
import { Role } from '../../common/enums/role.enum';
import { CourtStatus } from '../courts/entities/court.entity';
import type { User } from '../users/entities/user.entity';

describe('BookingService', () => {
  const customer = { id: 'u1', role: Role.CUSTOMER } as User;
  const staff = { id: 's1', role: Role.STAFF } as User;
  const court = {
    id: 'c1',
    basePrice: 100,
    status: CourtStatus.ACTIVE,
    venue: { openTime: '06:00', closeTime: '22:00', status: 'ACTIVE' },
  };
  const tomorrow = (hour: number) => {
    const d = new Date(Date.now() + 86_400_000);
    d.setUTCHours(hour, 0, 0, 0);
    return d.toISOString();
  };

  let bookings: Record<string, jest.Mock>;
  let service: BookingService;

  beforeEach(() => {
    bookings = {
      createOnCourt: jest.fn(async (data) => data),
      update: jest.fn(async (_id, data) => data),
      updateInCourtTransaction: jest.fn(async (_id, _courtId, data) => data),
      reportSummary: jest.fn(),
      findById: jest.fn(),
      expireStaleHolds: jest.fn(async () => undefined),
    };
    const courts = { findById: jest.fn(async () => court) };
    // Real pricing; the test court has no peak window, so base price per hour.
    service = new BookingService(
      bookings as never,
      new BookingPolicy(),
      courts as never,
    );
  });

  it('prices the slot and saves it through the per-court lock', async () => {
    const booking = await service.create(customer, {
      courtId: 'c1',
      startAt: tomorrow(10),
      endAt: tomorrow(12),
      quantity: 2,
    });
    expect(bookings.createOnCourt).toHaveBeenCalledWith(
      expect.objectContaining({ courtId: 'c1' }),
    );
    expect(booking).toMatchObject({
      status: BookingStatus.PENDING,
      unitPrice: '100.00',
      totalPrice: '400.00',
    });
  });

  it('turns an overlap constraint error into 409', async () => {
    bookings.createOnCourt.mockRejectedValue({ code: '23P01' });
    await expect(
      service.hold(customer, {
        courtId: 'c1',
        startAt: tomorrow(10),
        endAt: tomorrow(11),
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects past slots and times without a zone', async () => {
    const past = new Date(Date.now() - 3_600_000).toISOString();
    await expect(
      service.create(customer, {
        courtId: 'c1',
        startAt: past,
        endAt: tomorrow(1),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.create(customer, {
        courtId: 'c1',
        startAt: '2030-01-01T10:00:00',
        endAt: '2030-01-01T11:00:00',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lists busy slots for a day in Vietnam time', async () => {
    bookings.findBusy = jest.fn(async () => []);
    await expect(service.availability('c1', '2030-01-02')).resolves.toEqual({
      courtId: 'c1',
      date: '2030-01-02',
      openTime: '06:00',
      closeTime: '22:00',
      busy: [],
    });
    expect(bookings.expireStaleHolds).toHaveBeenCalledWith('c1');
    expect(bookings.findBusy).toHaveBeenCalledWith(
      'c1',
      new Date('2030-01-01T17:00:00Z'),
      new Date('2030-01-02T17:00:00Z'),
    );
  });

  it('shows reports to staff only', async () => {
    bookings.countByStatus = jest.fn(async () => [
      { status: BookingStatus.PENDING, count: 2 },
    ]);
    bookings.countByMonth = jest.fn(async () => []);
    await expect(service.reportByStatus(staff)).resolves.toEqual([
      { status: BookingStatus.PENDING, count: 2 },
    ]);
    await service.reportByMonth(staff, 2026);
    expect(bookings.countByMonth).toHaveBeenCalledWith(
      2026,
      'Asia/Ho_Chi_Minh',
    );
    expect(() => service.reportByStatus(customer)).toThrow(ForbiddenException);
  });

  it.each([
    [25 * 24, '0.00'],
    [12, '30.00'],
    [1, '100.00'],
  ])('charges the cancel fee with %i hours remaining', async (hours, fee) => {
    const startAt = new Date(Date.now() + hours * 3_600_000);
    bookings.findById.mockResolvedValue({
      id: 'b1',
      userId: 'u1',
      status: BookingStatus.PENDING,
      startAt,
      totalPrice: '100.00',
    });
    const updated = await service.cancel(customer, 'b1');
    expect(updated).toMatchObject({
      status: BookingStatus.CANCELLED,
      cancellationFee: fee,
    });
  });

  it('blocks cancelling others, twice, or after start', async () => {
    bookings.findById.mockResolvedValueOnce({
      id: 'b1',
      userId: 'other',
      status: BookingStatus.PENDING,
    });
    await expect(service.cancel(customer, 'b1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    bookings.findById.mockResolvedValueOnce({
      id: 'b1',
      userId: 'u1',
      status: BookingStatus.CANCELLED,
    });
    await expect(service.cancel(customer, 'b1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    bookings.findById.mockResolvedValueOnce({
      id: 'b1',
      userId: 'u1',
      status: BookingStatus.PENDING,
      startAt: new Date(Date.now() - 1000),
    });
    await expect(service.cancel(customer, 'b1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('lets admin edit a booking and recomputes the price', async () => {
    const admin = { id: 'a1', role: Role.ADMIN } as User;
    bookings.findById.mockResolvedValue({
      id: 'b1',
      courtId: 'c1',
      court,
      quantity: 1,
      status: BookingStatus.PENDING,
      startAt: new Date(tomorrow(10)),
      endAt: new Date(tomorrow(11)),
    });
    const updated = await service.update(admin, 'b1', {
      endAt: tomorrow(13),
      status: BookingStatus.CONFIRMED,
    });
    expect(updated).toMatchObject({
      totalPrice: '300.00',
      status: BookingStatus.CONFIRMED,
    });
    expect(updated.confirmedAt).toBeInstanceOf(Date);
    await expect(service.update(customer, 'b1', {})).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    await expect(
      service.update(admin, 'b1', { endAt: tomorrow(9) }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lists own bookings for customers and all for staff; only admin deletes', async () => {
    bookings.findByUserId = jest.fn(async () => []);
    bookings.findAll = jest.fn(async () => []);
    bookings.remove = jest.fn(async () => undefined);
    await service.findAll(customer);
    expect(bookings.findByUserId).toHaveBeenCalledWith('u1');
    await service.findAll(staff);
    expect(bookings.findAll).toHaveBeenCalled();
    bookings.findById.mockResolvedValue({ id: 'b1', userId: 'other' });
    await expect(service.findOne(customer, 'b1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    await expect(service.remove(staff, 'b1')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    bookings.findById.mockResolvedValueOnce(null);
    await expect(service.findOne(customer, 'x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('confirms and rejects pending bookings', async () => {
    bookings.findById.mockResolvedValue({
      id: 'b1',
      status: BookingStatus.PENDING,
    });
    await expect(
      service.changeStatus(staff, 'b1', BookingStatus.CONFIRMED),
    ).resolves.toMatchObject({ status: BookingStatus.CONFIRMED });
    await expect(
      service.changeStatus(staff, 'b1', BookingStatus.REJECTED),
    ).resolves.toMatchObject({ status: BookingStatus.REJECTED });
    await expect(
      service.changeStatus(customer, 'b1', BookingStatus.CONFIRMED),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('stores the rejection and cancellation reasons', async () => {
    bookings.findById.mockResolvedValue({
      id: 'b1',
      userId: 'u1',
      status: BookingStatus.PENDING,
      startAt: new Date(Date.now() + 48 * 3_600_000),
      totalPrice: '100.00',
    });
    await expect(
      service.changeStatus(staff, 'b1', BookingStatus.REJECTED, ' Bảo trì '),
    ).resolves.toMatchObject({ rejectionReason: 'Bảo trì' });
    await expect(
      service.cancel(staff, 'b1', 'Mất điện'),
    ).resolves.toMatchObject({ cancellationReason: 'Mất điện' });
  });

  it('charges only the owner; staff cancelling another user booking is free', async () => {
    const startAt = new Date(Date.now() + 2 * 3_600_000);
    bookings.findById.mockResolvedValue({
      id: 'b1',
      userId: 'u1',
      status: BookingStatus.CONFIRMED,
      startAt,
      totalPrice: '100.00',
    });
    await expect(service.cancel(staff, 'b1')).resolves.toMatchObject({
      cancellationFee: '0.00',
    });
    // Staff cancelling their own booking pays like any customer.
    bookings.findById.mockResolvedValue({
      id: 'b2',
      userId: 's1',
      status: BookingStatus.CONFIRMED,
      startAt,
      totalPrice: '100.00',
    });
    await expect(service.cancel(staff, 'b2')).resolves.toMatchObject({
      cancellationFee: '100.00',
    });
  });

  it('does not cancel an expired booking', async () => {
    bookings.findById.mockResolvedValue({
      id: 'b1',
      userId: 'u1',
      status: BookingStatus.EXPIRED,
      startAt: new Date(Date.now() + 48 * 3_600_000),
      totalPrice: '100.00',
    });
    await expect(service.cancel(customer, 'b1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('returns 409 when the status changed before the update', async () => {
    bookings.findById.mockResolvedValue({
      id: 'b1',
      courtId: 'c1',
      userId: 'u1',
      status: BookingStatus.PENDING,
      startAt: new Date(Date.now() + 48 * 3_600_000),
      totalPrice: '100.00',
    });
    bookings.updateInCourtTransaction.mockResolvedValue(null);
    await expect(service.cancel(customer, 'b1')).rejects.toBeInstanceOf(
      ConflictException,
    );
    await expect(
      service.changeStatus(staff, 'b1', BookingStatus.CONFIRMED),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(bookings.updateInCourtTransaction).toHaveBeenLastCalledWith(
      'b1',
      'c1',
      expect.anything(),
      BookingStatus.PENDING,
    );
  });

  it('does not confirm a cancelled booking', async () => {
    bookings.findById.mockResolvedValue({
      id: 'b1',
      status: BookingStatus.CANCELLED,
    });
    await expect(
      service.changeStatus(staff, 'b1', BookingStatus.CONFIRMED),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(bookings.updateInCourtTransaction).not.toHaveBeenCalled();
  });

  describe('reportSummary', () => {
    const thisYear = new Date().getFullYear();

    it('fills all 12 months and every status for a year', async () => {
      bookings.reportSummary.mockResolvedValue({
        statusCounts: [
          { status: BookingStatus.CONFIRMED, count: 3 },
          { status: BookingStatus.PENDING, count: 2 },
        ],
        monthly: [{ month: 11, count: 5 }],
        revenue: '660000.00',
        dailyRevenue: [],
        firstYear: thisYear - 1,
      });
      const report = await service.reportSummary(staff, thisYear);
      expect(bookings.reportSummary).toHaveBeenCalledWith(
        thisYear,
        null,
        'Asia/Ho_Chi_Minh',
      );
      expect(report.total).toBe(5);
      expect(report.statusCounts).toMatchObject({
        CONFIRMED: 3,
        PENDING: 2,
        EXPIRED: 0,
        CANCELLED: 0,
      });
      expect(report.monthly).toHaveLength(12);
      expect(report.monthly?.[10]).toEqual({ month: 11, count: 5 });
      expect(report.monthly?.[0]).toEqual({ month: 1, count: 0 });
      expect(report.revenue).toBe(660000);
      expect(report.dailyRevenue).toBeNull();
      expect(report.years).toEqual([thisYear, thisYear - 1]);
    });

    it('returns one entry per day of the chosen month', async () => {
      bookings.reportSummary.mockResolvedValue({
        statusCounts: [],
        monthly: [],
        revenue: '300000.00',
        dailyRevenue: [{ day: 29, revenue: '300000.00' }],
        firstYear: null,
      });
      const report = await service.reportSummary(staff, 2028, 2);
      expect(report.monthly).toBeNull();
      expect(report.total).toBe(0);
      expect(report.dailyRevenue).toHaveLength(29);
      expect(report.dailyRevenue?.[28]).toEqual({ day: 29, revenue: 300000 });
      expect(report.years).toEqual([thisYear]);
    });

    it('is for staff and admin only', async () => {
      await expect(
        service.reportSummary(customer, thisYear),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});
