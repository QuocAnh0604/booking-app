import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryModule } from '../categories/category.module';
import { VenueModule } from '../venues/venue.module';
import { Court } from './entities/court.entity';
import { CourtController } from './court.controller';
import { CourtPolicy } from './court.policy';
import { CourtService } from './court.service';
import { CourtRepository } from './repositories/court.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Court]), VenueModule, CategoryModule],
  controllers: [CourtController],
  providers: [CourtService, CourtRepository, CourtPolicy],
  exports: [CourtRepository, CourtService],
})
export class CourtModule {}
