import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProvidersModule } from '../providers/providers.module';
import { Venue } from './entities/venue.entity';
import { VenueController } from './venue.controller';
import { VenuePolicy } from './venue.policy';
import { VenueService } from './venue.service';
import { VenueRepository } from './repositories/venue.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Venue]), ProvidersModule],
  controllers: [VenueController],
  providers: [VenueService, VenueRepository, VenuePolicy],
  exports: [VenueRepository, VenueService],
})
export class VenueModule {}
