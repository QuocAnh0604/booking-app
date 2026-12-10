import 'dotenv/config';
import { Logger } from '@nestjs/common';
import dataSource from './data-source';
import { Category } from '../features/categories/entities/category.entity';
import { Court, CourtStatus } from '../features/courts/entities/court.entity';
import { Venue } from '../features/venues/entities/venue.entity';

const uuid = (prefix: string, n: number) =>
  `${prefix}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const logger = new Logger('SeedCourts');

// Giá thường theo venue (mock: price).
const BASE_PRICE: Record<number, number> = {
  1: 80_000,
  2: 150_000,
  3: 300_000,
  4: 200_000,
  5: 90_000,
  6: 180_000,
  7: 280_000,
  8: 220_000,
  9: 160_000,
  10: 95_000,
  11: 320_000,
};
// Sức chứa theo category (mock không có, nên đây là giá trị giả định).
const CAPACITY: Record<number, number> = { 1: 4, 2: 4, 3: 10, 4: 4 };

// [id, venueId, categoryId, name, active]
// category: 1 Cầu lông, 2 Pickleball, 3 Bóng đá mini, 4 Tennis
const rows: [number, number, number, string, boolean][] = [
  [1, 1, 1, 'Sân 1', true],
  [2, 1, 1, 'Sân 2', true],
  [3, 1, 1, 'Sân 3', true],
  [4, 1, 1, 'Sân 4', false],
  [5, 2, 2, 'Court A', true],
  [6, 2, 2, 'Court B', true],
  [7, 2, 2, 'Court C', true],
  [8, 2, 2, 'Court D', true],
  [9, 2, 2, 'Court E', true],
  [10, 3, 3, 'Sân 5A', true],
  [11, 3, 3, 'Sân 5B', true],
  [12, 3, 3, 'Sân 7', true],
  [13, 4, 4, 'Court 1', true],
  [14, 4, 4, 'Court 2', true],
  [15, 4, 4, 'Court 3', true],
  [16, 5, 1, 'Riverside 1', true],
  [17, 5, 1, 'Riverside 2', true],
  [18, 6, 2, 'Paddle 1', true],
  [19, 6, 2, 'Paddle 2', true],
  [20, 7, 3, 'Cỏ Đông 1', true],
  [21, 8, 4, 'West Lake 1', true],
  [22, 9, 2, 'Pickleball 1', true],
  [23, 10, 1, 'Riverside 3', true],
  [24, 11, 3, 'Football 1', true],
];

const seedCourts = rows.map(([n, venue, category, name, active]) => ({
  id: uuid('b0000000', n),
  venueId: uuid('d0000000', venue),
  categoryId: uuid('a0000000', category),
  name,
  basePrice: BASE_PRICE[venue],
  capacity: CAPACITY[category],
  status: active ? CourtStatus.ACTIVE : CourtStatus.INACTIVE,
}));

async function main(): Promise<void> {
  await dataSource.initialize();
  try {
    const repository = dataSource.getRepository(Court);
    const venues = dataSource.getRepository(Venue);
    const categories = dataSource.getRepository(Category);

    for (const input of seedCourts) {
      if (!(await venues.findOneBy({ id: input.venueId })))
        throw new Error(`Missing venue for court ${input.name}`);
      if (!(await categories.findOneBy({ id: input.categoryId })))
        throw new Error(`Missing category for court ${input.name}`);
      await repository.save(repository.create(input));
      logger.log(`Created or updated court: ${input.name}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  logger.error('Failed to seed courts', error);
  process.exitCode = 1;
});
