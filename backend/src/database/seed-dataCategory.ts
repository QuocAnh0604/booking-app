import 'dotenv/config';
import dataSource from './data-source';
import { Category } from '../features/categories/entities/category.entity';

const uuid = (prefix: string, n: number) =>
  `${prefix}-0000-4000-8000-${String(n).padStart(12, '0')}`;

const seedCategories = [
  { id: uuid('a0000000', 1), slug: 'badminton', name: 'Cầu lông', description: 'Sân cầu lông.' },
  { id: uuid('a0000000', 2), slug: 'pickleball', name: 'Pickleball', description: 'Sân pickleball.' },
  { id: uuid('a0000000', 3), slug: 'football', name: 'Bóng đá mini', description: 'Sân bóng đá mini.' },
  { id: uuid('a0000000', 4), slug: 'tennis', name: 'Tennis', description: 'Sân tennis.' },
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