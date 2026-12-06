import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  MonthlyReportQueryDto,
  ReportSummaryQueryDto,
} from './dto/booking-query.dto';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingReasonDto } from './dto/booking-reason.dto';
import type { User } from '../users/entities/user.entity';
import { BookingStatus } from '../../common/enums/booking-status.enum';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post('hold')
  @HttpCode(HttpStatus.CREATED)
  @Can.Anyone()
  hold(@CurrentUser() user: User, @Body() createBookingDto: CreateBookingDto) {
    return this.bookingService.hold(user, createBookingDto);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Can.Anyone()
  create(
    @CurrentUser() user: User,
    @Body() createBookingDto: CreateBookingDto,
  ) {
    return this.bookingService.create(user, createBookingDto);
  }

  @Patch(':id/submit-hold')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  submitHold(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.bookingService.submitHold(user, id);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  findAll(@CurrentUser() user: User) {
    return this.bookingService.findAll(user);
  }

  @Get('management')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  findAllForManagement(@CurrentUser() user: User) {
    return this.bookingService.findAllForManagement(user);
  }

  // Declared before ':id' so Express does not route 'reports' into ParseUUIDPipe.
  @Get('reports/status')
  @Can.Anyone()
  reportByStatus(@CurrentUser() user: User) {
    return this.bookingService.reportByStatus(user);
  }

  @Get('reports/summary')
  @Can.Anyone()
  reportSummary(
    @CurrentUser() user: User,
    @Query() query: ReportSummaryQueryDto,
  ) {
    return this.bookingService.reportSummary(user, query.year, query.month);
  }

  @Get('reports/monthly')
  @Can.Anyone()
  reportByMonth(
    @CurrentUser() user: User,
    @Query() query: MonthlyReportQueryDto,
  ) {
    return this.bookingService.reportByMonth(user, query.year);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  findOne(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.bookingService.findOne(user, id);
  }

  @Patch(':id/confirm')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  confirm(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.bookingService.changeStatus(user, id, BookingStatus.CONFIRMED);
  }

  @Patch(':id/reject')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  reject(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: BookingReasonDto,
  ) {
    return this.bookingService.changeStatus(
      user,
      id,
      BookingStatus.REJECTED,
      dto.reason,
    );
  }

  @Patch(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  cancel(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: BookingReasonDto,
  ) {
    return this.bookingService.cancel(user, id, dto.reason);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  update(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateBookingDto: UpdateBookingDto,
  ) {
    return this.bookingService.update(user, id, updateBookingDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @Can.Anyone()
  remove(
    @CurrentUser() user: User,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.bookingService.remove(user, id);
  }
}
