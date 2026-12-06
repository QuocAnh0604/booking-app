import { MigrationInterface, QueryRunner } from 'typeorm';

/** Per-court peak price: one daily window [peakStart, peakEnd) in venue time. */
export class AddPeakPricingToCourts1795415917508 implements MigrationInterface {
  name = 'AddPeakPricingToCourts1795415917508';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE courts
      ADD COLUMN IF NOT EXISTS "peakPrice" integer CHECK ("peakPrice" >= 0),
      ADD COLUMN IF NOT EXISTS "peakStart" time,
      ADD COLUMN IF NOT EXISTS "peakEnd" time,
      ADD CONSTRAINT chk_courts_peak_pair CHECK (("peakStart" IS NULL) = ("peakEnd" IS NULL)),
      ADD CONSTRAINT chk_courts_peak_range CHECK ("peakStart" IS NULL OR "peakStart" < "peakEnd")`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE courts
      DROP CONSTRAINT IF EXISTS chk_courts_peak_range,
      DROP CONSTRAINT IF EXISTS chk_courts_peak_pair,
      DROP COLUMN IF EXISTS "peakEnd",
      DROP COLUMN IF EXISTS "peakStart",
      DROP COLUMN IF EXISTS "peakPrice"`);
  }
}
