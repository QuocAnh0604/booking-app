import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { BookingService } from './booking.service';
import { AvailabilityQueryDto, PriceQueryDto } from './dto/booking-query.dto';

// Lives in the booking module: courts cannot import bookings without a module cycle.
@Controller('courts')
export class CourtAvailabilityController {
  constructor(private readonly bookingService: BookingService) {}

  @Get(':id/availability')
  @Can.Anyone()
  availability(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query() query: AvailabilityQueryDto,
  ) {
    return this.bookingService.availability(id, query.date);
  }

  @Get(':id/price')
  @Can.Anyone()
  price(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query() query: PriceQueryDto,
  ) {
    return this.bookingService.quote(id, query.startAt, query.endAt);
  }
}
