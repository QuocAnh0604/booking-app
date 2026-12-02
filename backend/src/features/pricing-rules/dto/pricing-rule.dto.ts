import { PartialType } from '@nestjs/mapped-types';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class CreatePricingRuleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  /** +50 = 50% more expensive, -20 = 20% discount. */
  @IsInt()
  @Min(-100)
  @Max(1000)
  surchargePercent!: number;

  /** 0 = Sunday … 6 = Saturday. Empty or missing = every day. */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  daysOfWeek?: number[];

  @IsOptional()
  @Matches(TIME, { message: 'startTime must be HH:MM' })
  startTime?: string;

  @IsOptional()
  @Matches(TIME, { message: 'endTime must be HH:MM' })
  endTime?: string;

  @IsOptional()
  @Matches(DATE, { message: 'validFrom must be YYYY-MM-DD' })
  validFrom?: string;

  @IsOptional()
  @Matches(DATE, { message: 'validTo must be YYYY-MM-DD' })
  validTo?: string;
}

export class UpdatePricingRuleDto extends PartialType(CreatePricingRuleDto) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class PriceQueryDto {
  @IsString()
  startAt!: string;

  @IsString()
  endAt!: string;
}
