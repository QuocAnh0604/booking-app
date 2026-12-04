import { PartialType } from '@nestjs/mapped-types';
import { CreateBookingDto } from './create-booking.dto';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  MaxLength,
  IsString,
} from 'class-validator';
import { BookingStatus } from '../../../common/enums/booking-status.enum';

export class UpdateBookingDto extends PartialType(CreateBookingDto) {
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @IsOptional()
  @IsDateString()
  confirmedAt?: string | null;

  @IsOptional()
  @IsDateString()
  cancelledAt?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  rejectionReason?: string | null;
}
