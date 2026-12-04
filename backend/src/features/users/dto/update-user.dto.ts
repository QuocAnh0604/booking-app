import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { Role } from '../../../common/enums/role.enum';
export class UpdateUserDto {
  @IsOptional()
  @Length(2, 255)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  fullName?: string;
  @IsOptional()
  @IsEmail()
  @IsString()
  email?: string;
  @IsOptional()
  @IsString()
  @Length(9, 20)
  @Matches(/^\+?[0-9]+$/, { message: 'phone must contain only digits' })
  phone?: string;
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
