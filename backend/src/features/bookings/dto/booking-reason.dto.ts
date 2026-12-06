import { IsOptional, IsString, MaxLength } from 'class-validator';

export class BookingReasonDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  reason?: string;
}
