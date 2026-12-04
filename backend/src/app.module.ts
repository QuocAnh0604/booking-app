import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './features/users/entities/user.entity';
import { Booking } from './features/bookings/entities/booking.entity';
import { Provider } from './features/providers/entities/provider.entity';
import { AuthenticationModule } from '@nestjs/authentication';
import { UserModule } from './features/users/user.module';
import { AuthModule } from './features/auths/auth.module';
import { ProvidersModule } from './features/providers/providers.module';
import type { Duration } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { BookingModule } from './features/bookings/booking.module';
import { Category } from './features/categories/entities/category.entity';
import { CategoryModule } from './features/categories/category.module';
import { CategoryPolicy } from './features/categories/category.policy';
import { UserPolicy } from './features/users/policies/user.policy';
import { ProvidersPolicy } from './features/providers/providers.policy';
import { Venue } from './features/venues/entities/venue.entity';
import { Court } from './features/courts/entities/court.entity';
import { VenueModule } from './features/venues/venue.module';
import { CourtModule } from './features/courts/court.module';
import { VenuePolicy } from './features/venues/venue.policy';
import { CourtPolicy } from './features/courts/court.policy';
import { CourtPricingRule } from './features/pricing-rules/entities/court-pricing-rule.entity';
import { PricingRuleModule } from './features/pricing-rules/pricing-rule.module';
import { PricingRulePolicy } from './features/pricing-rules/pricing-rule.policy';
import { RefreshToken } from './features/auths/entities/refresh-token.entity';
import { validateEnvironment } from './config/env.validation';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnvironment,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('DB_HOST'),
        port: Number(configService.getOrThrow<string>('DB_PORT')),
        username: configService.getOrThrow<string>('DB_USERNAME'),
        password: configService.getOrThrow<string>('DB_PASSWORD'),
        database: configService.getOrThrow<string>('DB_NAME'),
        entities: [
          User,
          Provider,
          Category,
          Booking,
          Venue,
          Court,
          CourtPricingRule,
          RefreshToken,
        ],
      }),
    }),
    AuthenticationModule.forRootAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: {
          key: config.getOrThrow<string>('JWT_ACCESS_TOKEN'),
          ttl: config.get<string>('JWT_ACCESS_TTL', '15m') as Duration,
        },
        refreshToken: {
          key: config.getOrThrow<string>('JWT_REFRESH_TOKEN'),
          ttl: config.get<string>('JWT_REFRESH_TTL', '7d') as Duration,
        },
        allowInMemoryStorage: false,
      }),
    }),
    AuthorizationModule.forRoot({
      policies: [
        UserPolicy,
        CategoryPolicy,
        ProvidersPolicy,
        VenuePolicy,
        CourtPolicy,
        PricingRulePolicy,
      ],
    }),
    UserModule,
    AuthModule,
    ProvidersModule,
    CategoryModule,
    BookingModule,
    VenueModule,
    CourtModule,
    PricingRuleModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
