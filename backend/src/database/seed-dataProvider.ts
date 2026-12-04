import 'dotenv/config';
import { Logger } from '@nestjs/common';
import dataSource from './data-source';
import { Provider } from '../features/providers/entities/provider.entity';

const uuid = (prefix: string, n: number) =>
  `${prefix}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const logger = new Logger('SeedProviders');

const seedProviders = [
  {
    id: uuid('11111111', 1),
    name: 'Công ty Thăng Long Sports',
    address: '12 Trần Duy Hưng, Cầu Giấy, Hà Nội',
    phoneNumber: '024 3333 4444',
    description: 'Đơn vị vận hành sân thể thao. Email: contact@thanglong.vn',
    imageUrl: 'https://images.example.com/providers/thanglong.jpg',
  },
  {
    id: uuid('11111111', 2),
    name: 'Riverside Active Group',
    address: '28 Nguyễn Văn Cừ, Long Biên, Hà Nội',
    phoneNumber: '024 3555 6666',
    description: 'Đơn vị vận hành sân thể thao. Email: hello@riverside.vn',
    imageUrl: 'https://images.example.com/providers/riverside.jpg',
  },
  {
    id: uuid('11111111', 3),
    name: 'West Lake Sport Co.',
    address: '10 Lạc Long Quân, Tây Hồ, Hà Nội',
    phoneNumber: '024 3777 8888',
    description: 'Đơn vị vận hành sân thể thao. Email: support@westlake.vn',
    imageUrl: 'https://images.example.com/providers/westlake.jpg',
  },
];

async function main(): Promise<void> {
  await dataSource.initialize();
  try {
    const repository = dataSource.getRepository(Provider);
    for (const input of seedProviders) {
      await repository.save(repository.create(input));
      logger.log(`Created or updated provider: ${input.name}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  logger.error('Failed to seed providers', error);
  process.exitCode = 1;
});
