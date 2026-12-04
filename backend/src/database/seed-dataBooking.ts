import 'dotenv/config';
import { Logger } from '@nestjs/common';
import dataSource from './data-source';
import { Booking } from '../features/bookings/entities/booking.entity';
import { Court } from '../features/courts/entities/court.entity';
import { User } from '../features/users/entities/user.entity';
import { BookingStatus } from '../common/enums/booking-status.enum';

const uuid = (prefix: string, n: number) =>
  `${prefix}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const logger = new Logger('SeedBookings');

// Mock lưu giờ theo giờ Việt Nam, nên đổi sang thời điểm tuyệt đối bằng offset +07:00.
const at = (date: string, hour: number) =>
  new Date(`${date}T${String(hour).padStart(2, '0')}:00:00+07:00`);

type SeedBooking = {
  id: number;
  userEmail: string;
  courtNo: number;
  date: string;
  from: number;
  to: number;
  totalPrice: number;
  status: BookingStatus;
  reason: string;
};

const seedBookings: SeedBooking[] = [
  {
    id: 1042,
    userEmail: 'an@email.com',
    courtNo: 2,
    date: '2026-12-01',
    from: 18,
    to: 20,
    totalPrice: 240_000,
    status: BookingStatus.PENDING,
    reason: '',
  },
  {
    id: 1041,
    userEmail: 'binh@email.com',
    courtNo: 5,
    date: '2026-11-28',
    from: 7,
    to: 8,
    totalPrice: 150_000,
    status: BookingStatus.CONFIRMED,
    reason: '',
  },
  {
    id: 1040,
    userEmail: 'chi@email.com',
    courtNo: 12,
    date: '2026-11-30',
    from: 19,
    to: 21,
    totalPrice: 800_000,
    status: BookingStatus.REJECTED,
    reason: 'Sân bảo trì',
  },
  {
    id: 1039,
    userEmail: 'duy@email.com',
    courtNo: 13,
    date: '2026-12-03',
    from: 17,
    to: 19,
    totalPrice: 520_000,
    status: BookingStatus.CONFIRMED,
    reason: '',
  },
  {
    id: 1038,
    userEmail: 'an@email.com',
    courtNo: 16,
    date: '2026-12-04',
    from: 6,
    to: 8,
    totalPrice: 180_000,
    status: BookingStatus.PENDING,
    reason: '',
  },
  {
    id: 1037,
    userEmail: 'mai@email.com',
    courtNo: 18,
    date: '2026-12-05',
    from: 18,
    to: 20,
    totalPrice: 500_000,
    status: BookingStatus.CANCELLED,
    reason: 'Khách đổi lịch',
  },
  {
    id: 1036,
    userEmail: 'binh@email.com',
    courtNo: 20,
    date: '2026-12-06',
    from: 20,
    to: 22,
    totalPrice: 760_000,
    status: BookingStatus.PENDING,
    reason: '',
  },
  {
    id: 1035,
    userEmail: 'chi@email.com',
    courtNo: 21,
    date: '2026-12-07',
    from: 9,
    to: 11,
    totalPrice: 440_000,
    status: BookingStatus.CONFIRMED,
    reason: '',
  },
];

async function main(): Promise<void> {
  await dataSource.initialize();
  try {
    const bookingRepository = dataSource.getRepository(Booking);
    const userRepository = dataSource.getRepository(User);
    const courtRepository = dataSource.getRepository(Court);

    for (const input of seedBookings) {
      const [user, court] = await Promise.all([
        userRepository.findOneBy({ email: input.userEmail }),
        courtRepository.findOneBy({ id: uuid('b0000000', input.courtNo) }),
      ]);

      if (!user || !court) {
        throw new Error(
          `Missing user/court for booking ${input.id}. Run user and court seeds first.`,
        );
      }

      const startAt = at(input.date, input.from);
      const total = input.totalPrice.toFixed(2);
      const { status } = input;

      await bookingRepository.save(
        bookingRepository.create({
          id: uuid('c0000000', input.id),
          userId: user.id,
          courtId: court.id,
          startAt,
          endAt: at(input.date, input.to),
          quantity: 1,
          unitPrice: total, // giá của cả khung giờ cho 1 đơn vị
          totalPrice: total,
          status,
          note: status === BookingStatus.CANCELLED ? input.reason : undefined,
          confirmedAt: status === BookingStatus.CONFIRMED ? startAt : null,
          cancelledAt: status === BookingStatus.CANCELLED ? startAt : null,
          cancellationFee: status === BookingStatus.CANCELLED ? '0.00' : null,
          rejectedAt: status === BookingStatus.REJECTED ? startAt : null,
          rejectionReason:
            status === BookingStatus.REJECTED ? input.reason : null,
        }),
      );
      logger.log(`Created or updated booking: ${input.id}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  logger.error('Failed to seed bookings', error);
  process.exitCode = 1;
});
