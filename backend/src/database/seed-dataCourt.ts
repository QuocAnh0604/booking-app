import 'dotenv/config';
import dataSource from './data-source';
import { Category } from '../features/categories/entities/category.entity';
import { Court, CourtStatus } from '../features/courts/entities/court.entity';
import { Venue } from '../features/venues/entities/venue.entity';

const seedCourts = [
  {
    id: 'b1111111-1111-4111-8111-111111111111',
    venueId: 'd1111111-1111-4111-8111-111111111111',
    categoryId: 'a1111111-1111-4111-8111-111111111111',
    name: 'Badminton 01',
    basePrice: 100000,
    capacity: 4,
  },
  {
    id: 'b2222222-2222-4222-8222-222222222221',
    venueId: 'd1111111-1111-4111-8111-111111111111',
    categoryId: 'a1111111-1111-4111-8111-111111111111',
    name: 'Badminton 02',
    basePrice: 100000,
    capacity: 4,
  },
  {
    id: 'b3333333-3333-4333-8333-333333333331',
    venueId: 'd2222222-2222-4222-8222-222222222222',
    categoryId: 'a3333333-3333-4333-8333-333333333333',
    name: 'Pickleball 01',
    basePrice: 150000,
    capacity: 4,
  },
  {
    id: 'b4444444-4444-4444-8444-444444444442',
    venueId: 'd2222222-2222-4222-8222-222222222222',
    categoryId: 'a4444444-4444-4444-8444-444444444444',
    name: 'Tennis 01',
    basePrice: 200000,
    capacity: 4,
  },
];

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
      await repository.save(
        repository.create({ ...input, status: CourtStatus.ACTIVE }),
      );
      console.log(`Created or updated court: ${input.name}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('Failed to seed courts:', error);
  process.exitCode = 1;
});
