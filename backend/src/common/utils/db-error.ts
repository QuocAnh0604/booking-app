import { ConflictException } from '@nestjs/common';

/** Postgres error codes the services turn into 409. */
export const PgError = {
  UNIQUE: '23505',
  FOREIGN_KEY: '23503',
  EXCLUSION: '23P01',
} as const;

/** Throws 409 with `message` when `error` is the Postgres error `code`, else rethrows it. */
export function rethrowAsConflict(
  error: unknown,
  code: string,
  message: string,
): never {
  const err = error as { code?: string; driverError?: { code?: string } };
  if ((err.code ?? err.driverError?.code) === code)
    throw new ConflictException(message);
  throw error;
}
