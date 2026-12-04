import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from '../features/users/entities/user.entity';
import { Provider } from '../features/providers/entities/provider.entity';
import { Booking } from '../features/bookings/entities/booking.entity';
import { Venue } from '../features/venues/entities/venue.entity';
import { Court } from '../features/courts/entities/court.entity';
import { Category } from '../features/categories/entities/category.entity';
import { CourtPricingRule } from '../features/pricing-rules/entities/court-pricing-rule.entity';
import { RefreshToken } from '../features/auths/entities/refresh-token.entity';
import { getEnvironment, getRequiredEnvironment } from './environment';
export default new DataSource({
  type: 'postgres',
  host: getRequiredEnvironment('DB_HOST'),
  port: Number(getEnvironment('DB_PORT', '5432')),
  username: getRequiredEnvironment('DB_USERNAME'),
  password: getRequiredEnvironment('DB_PASSWORD'),
  database: getRequiredEnvironment('DB_NAME'),

  entities: [
    User,
    Provider,
    Category,
    Venue,
    Court,
    Booking,
    CourtPricingRule,
    RefreshToken,
  ],
  migrations: ['src/database/migrations/[0-9]*.ts'],

  synchronize: false,
  logging: getEnvironment('DB_LOGGING', 'false') === 'true',
});
