import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCancellationReasonToBookings1795415917507 implements MigrationInterface {
  name = 'AddCancellationReasonToBookings1795415917507';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE bookings ADD COLUMN IF NOT EXISTS "cancellationReason" text',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE bookings DROP COLUMN IF EXISTS "cancellationReason"',
    );
  }
}
