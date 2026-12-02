import { BadRequestException } from '@nestjs/common';

/** Trims `value` and requires 1..max characters. */
export function requiredText(
  value: string,
  max: number,
  field: string,
): string {
  const result = value.trim();
  if (!result || result.length > max)
    throw new BadRequestException(
      `${field} must be between 1 and ${max} characters`,
    );
  return result;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
