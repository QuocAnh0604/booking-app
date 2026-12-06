import { Module } from '@nestjs/common';
import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './entities/booking.entity';
import { BookingRepository } from './repositories/booking.repository';
import { BookingPolicy } from './booking.policy';
import { CourtModule } from '../courts/court.module';
import { CourtAvailabilityController } from './court-availability.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Booking]), CourtModule],
  controllers: [BookingController, CourtAvailabilityController],
  providers: [BookingService, BookingRepository, BookingPolicy],
  exports: [BookingRepository],
})
export class BookingModule {}
