import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DeepPartial,
  EntityManager,
  LessThanOrEqual,
  Repository,
} from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { Booking } from '../entities/booking.entity';
import { BookingStatus } from '../../../common/enums/booking-status.enum';

// Statuses that hold a slot; must match the WHERE of the ex_bookings_court_time constraint.
const LIVE_STATUSES = [
  BookingStatus.HELD,
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
];

@Injectable()
export class BookingRepository {
  constructor(
    @InjectRepository(Booking)
    private readonly repository: Repository<Booking>,
    private readonly configService: ConfigService,
  ) {}

  private setBookingLockTimeout(manager: EntityManager): Promise<unknown> {
    const timeoutMs = this.configService.getOrThrow<string>(
      'BOOKING_LOCK_TIMEOUT_MS',
    );
    return manager.query("SELECT set_config('lock_timeout', $1, true)", [
      `${timeoutMs}ms`,
    ]);
  }

  private bookingLockKey(
    courtId: string,
    startAt: Date,
    endAt: Date,
  ): string {
    return ['booking', courtId, startAt.toISOString(), endAt.toISOString()].join(
      ':',
    );
  }

  findAll(): Promise<Booking[]> {
    return this.repository.find({
      relations: { user: true, court: { venue: true, category: true } },
      order: { createdAt: 'DESC' },
    });
  }

  findByUserId(userId: string): Promise<Booking[]> {
    return this.repository.find({
      where: { userId },
      relations: { user: true, court: { venue: true, category: true } },
      order: { createdAt: 'DESC' },
    });
  }

  findById(id: string): Promise<Booking | null> {
    return this.repository.findOne({
      where: { id },
      relations: { user: true, court: { venue: true, category: true } },
    });
  }

  async update(
    id: string,
    data: DeepPartial<Booking>,
  ): Promise<Booking | null> {
    await this.repository.update(id, data as QueryDeepPartialEntity<Booking>);
    return this.findById(id);
  }

  /**
   * Updates under the court lock. With `expectedStatus`, the row changes only if it still has
   * that status; null means someone changed it first (e.g. confirm racing a cancel).
   */
  async updateInCourtTransaction(
    id: string,
    courtId: string,
    data: DeepPartial<Booking>,
    expectedStatus?: BookingStatus,
  ): Promise<Booking | null> {
    return this.repository.manager.transaction(async (manager) => {
      await this.setBookingLockTimeout(manager);
      const current = await manager.findOneBy(Booking, { id });
      if (!current) return null;

      const lockKey = this.bookingLockKey(
        courtId,
        data.startAt instanceof Date ? data.startAt : current.startAt,
        data.endAt instanceof Date ? data.endAt : current.endAt,
      );
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
        lockKey,
      ]);
      const result = await manager.update(
        Booking,
        expectedStatus ? { id, status: expectedStatus } : id,
        data as QueryDeepPartialEntity<Booking>,
      );
      if (expectedStatus && !result.affected) return null;
      return manager.findOne(Booking, {
        where: { id },
        relations: { user: true, court: { venue: true, category: true } },
      });
    });
  }

  /** Live bookings on a court that overlap [from, to). */
  findBusy(
    courtId: string,
    from: Date,
    to: Date,
  ): Promise<Pick<Booking, 'startAt' | 'endAt' | 'status'>[]> {
    return this.repository
      .createQueryBuilder('b')
      .select(['b.startAt', 'b.endAt', 'b.status'])
      .where('b.courtId = :courtId', { courtId })
      .andWhere('b.status IN (:...live)', { live: LIVE_STATUSES })
      .andWhere('b.startAt < :to AND b.endAt > :from', { from, to })
      .orderBy('b.startAt', 'ASC')
      .getMany();
  }

  async countByStatus(): Promise<{ status: BookingStatus; count: number }[]> {
    const rows = await this.repository
      .createQueryBuilder('b')
      .select('b.status', 'status')
      .addSelect('COUNT(*)::int', 'count')
      .groupBy('b.status')
      .orderBy('b.status')
      .getRawMany<{ status: BookingStatus; count: number }>();
    return rows;
  }

  /** Bookings per month of play time (startAt) in the given zone. */
  async countByMonth(
    year: number,
    timeZone: string,
  ): Promise<{ month: string; count: number }[]> {
    const month = `to_char(b."startAt" AT TIME ZONE :tz, 'YYYY-MM')`;
    return this.repository
      .createQueryBuilder('b')
      .select(month, 'month')
      .addSelect('COUNT(*)::int', 'count')
      .where(`EXTRACT(YEAR FROM b."startAt" AT TIME ZONE :tz) = :year`, {
        tz: timeZone,
        year,
      })
      .groupBy('month')
      .orderBy('month')
      .getRawMany<{ month: string; count: number }>();
  }

  /**
   * Report figures for a year, or one month of it, by play time (startAt) in `timeZone`.
   * Every number is aggregated in SQL; revenue counts CONFIRMED bookings only.
   */
  async reportSummary(
    year: number,
    month: number | null,
    timeZone: string,
  ): Promise<{
    statusCounts: { status: BookingStatus; count: number }[];
    monthly: { month: number; count: number }[];
    revenue: string;
    dailyRevenue: { day: number; revenue: string }[];
    firstYear: number | null;
  }> {
    const local = `(b."startAt" AT TIME ZONE :tz)`;
    const inPeriod = () => {
      const query = this.repository
        .createQueryBuilder('b')
        .where(`EXTRACT(YEAR FROM ${local}) = :year`, { tz: timeZone, year });
      return month
        ? query.andWhere(`EXTRACT(MONTH FROM ${local}) = :month`, { month })
        : query;
    };
    const confirmed = { confirmed: BookingStatus.CONFIRMED };

    const [statusCounts, monthly, revenueRow, dailyRevenue, firstYearRow] =
      await Promise.all([
        inPeriod()
          .select('b.status', 'status')
          .addSelect('COUNT(*)::int', 'count')
          .groupBy('b.status')
          .getRawMany<{ status: BookingStatus; count: number }>(),
        month
          ? Promise.resolve([])
          : inPeriod()
              .select(`EXTRACT(MONTH FROM ${local})::int`, 'month')
              .addSelect('COUNT(*)::int', 'count')
              .groupBy('month')
              .getRawMany<{ month: number; count: number }>(),
        inPeriod()
          .select('COALESCE(SUM(b."totalPrice"), 0)::text', 'revenue')
          .andWhere('b.status = :confirmed', confirmed)
          .getRawOne<{ revenue: string }>(),
        month
          ? inPeriod()
              .select(`EXTRACT(DAY FROM ${local})::int`, 'day')
              .addSelect('SUM(b."totalPrice")::text', 'revenue')
              .andWhere('b.status = :confirmed', confirmed)
              .groupBy('day')
              .getRawMany<{ day: number; revenue: string }>()
          : Promise.resolve([]),
        this.repository
          .createQueryBuilder('b')
          .select(`MIN(EXTRACT(YEAR FROM ${local}))::int`, 'year')
          .setParameter('tz', timeZone)
          .getRawOne<{ year: number | null }>(),
      ]);

    return {
      statusCounts,
      monthly,
      revenue: revenueRow?.revenue ?? '0',
      dailyRevenue,
      firstYear: firstYearRow?.year ?? null,
    };
  }

  // Frees the slot before an insert, so the overlap constraint does not count stale holds.
  async expireStaleHolds(
    courtId: string,
    manager: EntityManager = this.repository.manager,
  ): Promise<void> {
    await manager.update(
      Booking,
      {
        courtId,
        status: BookingStatus.HELD,
        expiresAt: LessThanOrEqual(new Date()),
      },
      { status: BookingStatus.EXPIRED },
    );
  }

  /**
   * Inserts one booking per court at a time. Without the lock, concurrent inserts into the same
   * slot wait on each other inside the exclusion constraint and Postgres aborts them as deadlocks.
   */
  createOnCourt(
    data: DeepPartial<Booking> & {
      courtId: string;
      startAt: Date;
      endAt: Date;
    },
  ): Promise<Booking> {
    return this.repository.manager.transaction(async (manager) => {
      await this.setBookingLockTimeout(manager);
      const lockKey = this.bookingLockKey(
        data.courtId,
        data.startAt,
        data.endAt,
      );
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
        lockKey,
      ]);
      await this.expireStaleHolds(data.courtId, manager);
      return manager.save(Booking, manager.create(Booking, data));
    });
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
