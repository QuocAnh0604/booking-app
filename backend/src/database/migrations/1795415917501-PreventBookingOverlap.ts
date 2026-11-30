import { MigrationInterface, QueryRunner } from 'typeorm';

/** Blocks two live bookings on the same court with overlapping time (see DB.md). */
export class PreventBookingOverlap1795415917501 implements MigrationInterface {
  name = 'PreventBookingOverlap1795415917501';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS btree_gist');
    await queryRunner.query(`ALTER TABLE bookings ADD CONSTRAINT ex_bookings_court_time
      EXCLUDE USING gist ("courtId" WITH =, tstzrange("startAt", "endAt") WITH &&)
      WHERE (status IN ('HELD', 'PENDING', 'CONFIRMED'))`);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_bookings_expires ON bookings ("expiresAt") WHERE status = 'HELD'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS idx_bookings_expires');
    await queryRunner.query(
      'ALTER TABLE bookings DROP CONSTRAINT IF EXISTS ex_bookings_court_time',
    );
  }
}
