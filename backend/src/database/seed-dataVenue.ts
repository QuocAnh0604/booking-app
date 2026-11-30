import 'dotenv/config';
import dataSource from './data-source';
import { Provider } from '../features/providers/entities/provider.entity';
import { Venue, VenueStatus } from '../features/venues/entities/venue.entity';

const seedVenues = [
  {
    id: 'd1111111-1111-4111-8111-111111111111',
    providerId: '11111111-1111-4111-8111-111111111111',
    name: 'Smash Zone District 1',
    address: '12 Nguyen Hue, District 1, Ho Chi Minh City',
    phoneNumber: '+84 28 1234 5678',
  },
  {
    id: 'd2222222-2222-4222-8222-222222222222',
    providerId: '22222222-2222-4222-8222-222222222222',
    name: 'Green Bay Sports Nha Trang',
    address: '88 Tran Phu, Nha Trang, Khanh Hoa',
    phoneNumber: '+84 258 987 6543',
  },
];

async function main(): Promise<void> {
  await dataSource.initialize();
  try {
    const repository = dataSource.getRepository(Venue);
    const providers = dataSource.getRepository(Provider);
    for (const input of seedVenues) {
      if (!(await providers.findOneBy({ id: input.providerId }))) {
        throw new Error(`Missing provider for venue ${input.name}`);
      }
      await repository.save(
        repository.create({ ...input, status: VenueStatus.ACTIVE }),
      );
      console.log(`Created or updated venue: ${input.name}`);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('Failed to seed venues:', error);
  process.exitCode = 1;
});
