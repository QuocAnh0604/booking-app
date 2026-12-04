import { Injectable } from '@nestjs/common';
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
  ) {}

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

  async updateInCourtTransaction(
    id: string,
    courtId: string,
    data: DeepPartial<Booking>,
  ): Promise<Booking | null> {
    return this.repository.manager.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
        courtId,
      ]);
      await manager.update(
        Booking,
        id,
        data as QueryDeepPartialEntity<Booking>,
      );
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
    data: DeepPartial<Booking> & { courtId: string },
  ): Promise<Booking> {
    return this.repository.manager.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
        data.courtId,
      ]);
      await this.expireStaleHolds(data.courtId, manager);
      return manager.save(Booking, manager.create(Booking, data));
    });
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
