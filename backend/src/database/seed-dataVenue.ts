import 'dotenv/config';
import { Logger } from '@nestjs/common';
import dataSource from './data-source';
import { Provider } from '../features/providers/entities/provider.entity';
import { Venue, VenueStatus } from '../features/venues/entities/venue.entity';

const uuid = (prefix: string, n: number) =>
  `${prefix}-0000-4000-8000-${String(n).padStart(12, '0')}`;
const logger = new Logger('SeedVenues');

const seedVenues = [
  {
    n: 1,
    providerId: 1,
    name: 'Cầu lông Thăng Long',
    address: '12 Trần Duy Hưng, Cầu Giấy',
    phoneNumber: '024 3333 4444',
  },
  {
    n: 2,
    providerId: 1,
    name: 'Pickle Zone Q7',
    address: '45 Nguyễn Thị Thập, Quận 7',
    phoneNumber: '024 3333 4444',
  },
  {
    n: 3,
    providerId: 1,
    name: 'Sân 5 người Hòa Bình',
    address: '8 Khuất Duy Tiến, Thanh Xuân',
    phoneNumber: '024 3333 4444',
  },
  {
    n: 4,
    providerId: 3,
    name: 'Tennis Tây Hồ',
    address: '99 Xuân Diệu, Tây Hồ',
    phoneNumber: '024 3777 8888',
  },
  {
    n: 5,
    providerId: 2,
    name: 'Badminton Riverside',
    address: '28 Nguyễn Văn Cừ, Long Biên',
    phoneNumber: '024 3555 6666',
  },
  {
    n: 6,
    providerId: 2,
    name: 'Paddle Garden',
    address: '18 Hàm Nghi, Nam Từ Liêm',
    phoneNumber: '024 3555 6666',
  },
  {
    n: 7,
    providerId: 2,
    name: 'Sân Cỏ Đông',
    address: '55 Tam Trinh, Hoàng Mai',
    phoneNumber: '024 3555 6666',
  },
  {
    n: 8,
    providerId: 3,
    name: 'West Lake Tennis Club',
    address: '10 Lạc Long Quân, Tây Hồ',
    phoneNumber: '024 3777 8888',
  },
  {
    n: 9,
    providerId: 1,
    name: 'Thăng Long Pickleball Center',
    address: '120 Trần Duy Hưng, Cầu Giấy',
    phoneNumber: '024 3333 4444',
  },
  {
    n: 10,
    providerId: 2,
    name: 'Riverside Badminton Arena',
    address: '36 Nguyễn Văn Cừ, Long Biên',
    phoneNumber: '024 3555 6666',
  },
  {
    n: 11,
    providerId: 3,
    name: 'West Lake Football Park',
    address: '25 Võ Chí Công, Tây Hồ',
    phoneNumber: '024 3777 8888',
  },
];

async function main(): Promise<void> {
  await dataSource.initialize();
  try {
    const repository = dataSource.getRepository(Venue);
    const providers = dataSource.getRepository(Provider);

    for (const { n, providerId, ...rest } of seedVenues) {
      const pid = uuid('11111111', providerId);
      if (!(await providers.findOneBy({ id: pid }))) {
        throw new Error(
          `Missing provider for venue ${rest.name}. Run the provider seed first.`,
        );
      }
      await repository.save(
        repository.create({
          id: uuid('d0000000', n),
          providerId: pid,
          ...rest,
          status: VenueStatus.ACTIVE,
        }),
      );
      logger.log(`Created or updated venue: ${rest.name}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  logger.error('Failed to seed venues', error);
  process.exitCode = 1;
});
