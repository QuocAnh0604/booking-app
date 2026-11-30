import 'dotenv/config';
import dataSource from './data-source';
import { Category } from '../features/categories/entities/category.entity';

const seedCategories = [
  {
    id: 'a1111111-1111-4111-8111-111111111111',
    slug: 'badminton',
    name: 'Badminton',
    description: 'Sân cầu lông.',
  },
  {
    id: 'a2222222-2222-4222-8222-222222222222',
    slug: 'pickleball',
    name: 'Pickleball',
    description: 'Sân pickleball.',
  },
  {
    id: 'a3333333-3333-4333-8333-333333333333',
    slug: 'tennis',
    name: 'Tennis',
    description: 'Sân tennis.',
  },
  {
    id: 'a4444444-4444-4444-8444-444444444444',
    slug: 'football',
    name: 'Football',
    description: 'Sân bóng đá.',
  },
];

async function main(): Promise<void> {
  await dataSource.initialize();
  try {
    const repository = dataSource.getRepository(Category);
    for (const input of seedCategories) {
      await repository.save(repository.create(input));
      console.log(`Created or updated category: ${input.name}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('Failed to seed categories:', error);
  process.exitCode = 1;
});
