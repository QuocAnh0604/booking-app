import { Module } from '@nestjs/common';
import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './entities/booking.entity';
import { BookingRepository } from './repositories/booking.repository';
import { BookingPolicy } from './booking.policy';
import { CourtModule } from '../courts/court.module';
import { PricingRuleModule } from '../pricing-rules/pricing-rule.module';
import { CourtAvailabilityController } from './court-availability.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Booking]),
    CourtModule,
    PricingRuleModule,
  ],
  controllers: [BookingController, CourtAvailabilityController],
  providers: [BookingService, BookingRepository, BookingPolicy],
  exports: [BookingRepository],
})
export class BookingModule {}
